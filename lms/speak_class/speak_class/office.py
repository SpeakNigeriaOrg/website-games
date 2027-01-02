"""For whoever runs the office (/groups, only for moderators): a group with its teacher and its dates, and the families in it."""
import json
from datetime import date, datetime, timedelta

import frappe
from speak_class import consent
from speak_class.homework import LAST
from speak_class.live import zone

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
    if roles: frappe.get_doc("User", email).add_roles(*roles)
    return email


def write(batch, plan, minutes, tz, host):
    for no, d, t in plan:
        frappe.get_doc({"doctype": "LMS Live Class", "title": title(no), "class_no": no, "batch_name": batch, "host": host, "date": d, "time": t + ":00", "duration": minutes, "timezone": tz}).insert(ignore_permissions=True)


@frappe.whitelist(methods=["POST"])
def preview(start, days, skip="", first=1):
    office()
    return [[no, str(d), t, title(no)] for no, d, t in dates(*read(start, days, skip), max(1, int(first)), ONCE)]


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
