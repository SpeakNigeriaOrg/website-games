"""For whoever runs the office (/groups, only for moderators): a group with its teacher and its dates, and the families in it."""
import json
from datetime import date, datetime, timedelta

import frappe
from speak_class import consent
from speak_class.homework import LAST
from speak_class.live import zone
from speak_class.watch import outside

ONCE = 24  # so many classes are planned at a time


def office():
    if "Moderator" not in frappe.get_roles(frappe.session.user): frappe.throw("This page is for the office.", frappe.PermissionError)


def titles():
    return json.loads(frappe.read_file(frappe.get_app_path("speak_class", "classes.json")))


def title(no):
    return f"Class {no}: {titles()[no - 1]}"[:140]


def dates(start, days, skip, first, count):
    """[(number, date, time)]; days: {weekday, Monday 0: "HH:MM"}; skip: dates without class"""
    out, d = [], start
    while days and len(out) < count and first + len(out) <= LAST:
        if d.weekday() in days and d not in skip: out.append((first + len(out), d, days[d.weekday()]))
        d += timedelta(days=1)
    return out


def read(start, days, skip):
    days = json.loads(days) if isinstance(days, str) else days
    try:
        start = date.fromisoformat(str(start)); days = {int(k): datetime.strptime(v, "%H:%M").strftime("%H:%M") for k, v in days.items()}
        skip = {date.fromisoformat(s) for s in str(skip or "").replace(",", " ").split()}
    except ValueError: frappe.throw("Please write dates like 2027-01-09 and hours like 10:30.")
    if not days or not set(days) <= set(range(7)): frappe.throw("Please choose at least one day and its hour.")
    return start, days, skip


def person(email, name, *roles):
    """the account with this address, made if there is none; the letter to choose a password goes out if the site can write letters"""
    from speak_class.letters import can_write
    email = frappe.utils.validate_email_address(str(email).strip().lower(), throw=True)
    if not frappe.db.exists("User", email):
        first, _, last = consent.clean(name).partition(" ")
        u = frappe.get_doc({"doctype": "User", "email": email, "first_name": first, "last_name": last, "user_type": "Website User", "send_welcome_email": int(can_write())})
        u.flags.no_welcome_mail = not can_write()
        u.insert(ignore_permissions=True)
    if roles and not set(roles) <= set(frappe.get_roles(email)):
        u = frappe.get_doc("User", email); u.append_roles(*roles); u.save(ignore_permissions=True)  # the office may not change accounts itself
    return email


def write(batch, plan, minutes, tz, host):
    for no, d, t in plan:
        frappe.get_doc({"doctype": "LMS Live Class", "title": title(no), "class_no": no, "batch_name": batch, "host": host, "date": d, "time": t + ":00", "duration": minutes, "timezone": tz}).insert(ignore_permissions=True)


@frappe.whitelist(methods=["POST"])
def preview(start, days, skip="", first=1, timezone="America/Chicago", minutes=30):
    office(); z = zone(timezone)
    if not z: frappe.throw("The time zone has to be one like America/Chicago or Africa/Lagos.")
    at = lambda d, t: datetime.combine(d, datetime.strptime(t, "%H:%M").time(), z)
    return [[no, str(d), t, title(no), outside(at(d, t), at(d, t) + timedelta(minutes=int(minutes)))] for no, d, t in dates(*read(start, days, skip), max(1, int(first)), ONCE)]


@frappe.whitelist(methods=["POST"])
def create(name, teacher, start, days, timezone, teacher_name="", skip="", minutes=30, first=1):
    office()
    if not zone(timezone): frappe.throw("The time zone has to be one like America/Chicago or Africa/Lagos.")
    start, days, skip = read(start, days, skip); minutes, first = int(minutes), int(first)
    if not 10 <= minutes <= 180 or not 1 <= first <= LAST: frappe.throw("Please check the minutes and the number of the first class.")
    name = " ".join(str(name).split())[:100]
    if not name: frappe.throw("Please give the group a name.")
    teacher, plan = person(teacher, teacher_name or teacher.split("@")[0], "Course Creator"), dates(start, days, skip, first, ONCE)
    end = dates(start, days, skip, first, LAST)[-1][1]
    b = frappe.get_doc({"doctype": "LMS Batch", "title": name, "start_date": plan[0][1], "end_date": end + timedelta(days=60), "start_time": "00:00:00", "end_time": "23:59:00", "timezone": timezone, "medium": "Online",
        "description": "Live Yorùbá classes", "batch_details": "Live Yorùbá classes", "published": 0, "allow_self_enrollment": 0, "seat_count": 0, "show_live_class": 1, "class_keep_answers": 1, "class_record": 1, "instructors": [{"instructor": teacher}]}).insert(ignore_permissions=True)
    write(b.name, plan, minutes, timezone, teacher)
    return b.name


@frappe.whitelist(methods=["POST"])
def more(batch, skip=""):
    """the next classes, on the days and at the hours of the last planned ones"""
    office()
    last = frappe.get_all("LMS Live Class", {"batch_name": batch, "class_no": [">", 0]}, ["class_no", "date", "time", "duration", "timezone", "host"], order_by="class_no desc", limit=6, ignore_permissions=True)
    if not last: frappe.throw("There is no planned class to go on from.")
    days = {}
    for c in last: days.setdefault(c.date.weekday(), (datetime.min + c.time).strftime("%H:%M")) if (last[0].date - c.date).days < 7 else None
    plan = dates(*read(last[0].date + timedelta(days=1), days, skip), last[0].class_no + 1, ONCE)
    write(batch, plan, last[0].duration, last[0].timezone, last[0].host)
    end = frappe.db.get_value("LMS Batch", batch, "end_date")
    if plan and plan[-1][1] + timedelta(days=60) > end: frappe.db.set_value("LMS Batch", batch, "end_date", plan[-1][1] + timedelta(days=60))
    return len(plan)


@frappe.whitelist(methods=["POST"])
def add_family(batch, email, parent, children="", adult=0):
    """a parent and the children, or one adult learner. Somebody who is here already is not made twice"""
    office()
    if not frappe.db.exists("LMS Batch", batch): frappe.throw("There is no such group.")
    user = person(email, parent)
    if consent.is_child(user): frappe.throw("This address belongs to a child.")
    if int(adult):
        if not frappe.db.exists("Class Learner", {"student": user}): frappe.get_doc({"doctype": "Class Learner", "student": user, "adult": 1}).insert(ignore_permissions=True)
        into = [user]
    else:
        names = [consent.clean(n) for n in str(children).replace(",", "\n").split("\n") if n.strip()]
        if not names: frappe.throw("Please write the names of the children.")
        have = {str(frappe.db.get_value("User", c, "full_name")).casefold(): c for c in consent.children(user)}
        into = [have.get(n.casefold()) or consent.make_child(user, n) for n in names]
    new = [s for s in into if not frappe.db.exists("LMS Batch Enrollment", {"batch": batch, "member": s})]
    for s in new: frappe.get_doc({"doctype": "LMS Batch Enrollment", "batch": batch, "member": s}).insert(ignore_permissions=True)
    return len(new)


@frappe.whitelist(methods=["POST"])
def invite(user):
    """a letter to copy into WhatsApp, a text message or an e-mail, with a personal link that needs no password"""
    from speak_class import door
    office()
    first = frappe.db.get_value("User", user, "first_name")
    return f"Hello {first}, this is your personal link to your Speak Nigeria class page:\n{door.make(user)}\nOpen it on the phone, tablet or computer you will use for class. It works for 14 days. Please do not pass it on."


@frappe.whitelist(methods=["POST"])
def leave(batch, member):
    """out of this group; the account, the form and the answers stay"""
    office()
    for n in frappe.get_all("LMS Batch Enrollment", {"batch": batch, "member": member}, pluck="name"): frappe.delete_doc("LMS Batch Enrollment", n, ignore_permissions=True)


@frappe.whitelist(methods=["POST"])
def rename(member, name):
    office()
    if not consent.is_child(member): frappe.throw("Only the name of a child is changed here.")
    if consent.states([member])[member].state == "signed": frappe.throw("The form is already signed with this name.")
    first, _, last = consent.clean(name).partition(" ")
    u = frappe.get_doc("User", member); u.first_name, u.last_name = first, last; u.save(ignore_permissions=True)
    for n in frappe.get_all("LMS Batch Enrollment", {"member": member}, pluck="name"): frappe.db.set_value("LMS Batch Enrollment", n, "member_name", u.full_name)


def planned(name):
    c = frappe.get_doc("LMS Live Class", name)
    if not c.ours or str(c.date) < frappe.utils.nowdate(): frappe.throw("This class is over, or it is not one of ours.")
    return c


@frappe.whitelist(methods=["POST"])
def move(name, day, hour):
    """one class to another day or hour. The families get a letter (live.py), and the lessons stay in order"""
    from speak_class.live import start
    office(); c = planned(name)
    try: d, t = date.fromisoformat(day), datetime.strptime(hour, "%H:%M").time()
    except ValueError: frappe.throw("Please choose a day and an hour.")
    if datetime.combine(d, t, zone(c.timezone)) < datetime.now(zone(c.timezone)): frappe.throw("This time is over already.")
    c.date, c.time = d, t.strftime("%H:%M:%S"); c.save(ignore_permissions=True)
    rows = sorted(frappe.get_all("LMS Live Class", {"batch_name": c.batch_name, "class_no": [">", 0], "date": [">=", frappe.utils.nowdate()]}, ["name", "class_no", "date", "time", "timezone"], limit=0), key=start)
    for r, no in zip(rows, sorted(r.class_no for r in rows)):
        if r.class_no != no: frappe.db.set_value("LMS Live Class", r.name, {"class_no": no, "title": title(no)})


@frappe.whitelist(methods=["POST"])
def cancel(name):
    """no class on this date; its lesson goes to the next one (live.py)"""
    office(); planned(name); frappe.delete_doc("LMS Live Class", name, ignore_permissions=True)


@frappe.whitelist(methods=["POST"])
def teacher(batch, email, name=""):
    """one more teacher for a group, for example a substitute"""
    office(); b = frappe.get_doc("LMS Batch", batch); who = person(email, name or email.split("@")[0], "Course Creator")
    if who not in [i.instructor for i in b.instructors]: b.append("instructors", {"instructor": who}); b.save(ignore_permissions=True)


@frappe.whitelist(methods=["POST"])
def no_teacher(batch, user):
    office(); b = frappe.get_doc("LMS Batch", batch); left = [i for i in b.instructors if i.instructor != user]
    if not left: frappe.throw("A group needs a teacher. Please add the new one first.")
    b.set("instructors", left); b.save(ignore_permissions=True)


@frappe.whitelist(methods=["POST"])
def setting(batch, what, on):
    office()
    if what not in ("class_record", "class_keep_answers"): frappe.throw("There is no such setting.")
    frappe.db.set_value("LMS Batch", batch, what, int(bool(int(on))))
