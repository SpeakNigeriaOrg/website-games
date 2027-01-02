"""Who may go into which live class, and the signed pass that the class server (bbb/server/trial.py) accepts.
A batch of the LMS is a class. Its students go in as students, its instructors and the moderators of the LMS as teachers.
site_config.json: class_server_url, class_server_key (the same key is on the class server and nowhere else)."""
import base64, hashlib, hmac, json, time
import frappe
from speak_class import consent

try: from lms.lms.permissions import can_run_live_classes  # also the substitute, whom the LMS calls a live class conductor
except ImportError: can_run_live_classes = None

HOURS = 4  # so long the pass lets the same person back in, for example after the connection was lost


def teaches_in(user, batch):
    if "Moderator" in frappe.get_roles(user) or frappe.db.exists("Course Instructor", {"instructor": user, "parent": batch, "parenttype": "LMS Batch"}): return True
    return bool(can_run_live_classes and can_run_live_classes(batch, user=user))


def my_classes(user):
    """[(batch, title, teacher?)] of this person, those that are not over"""
    if user == "Guest": return []
    since, open_ = str(frappe.utils.add_days(frappe.utils.nowdate(), -1)), {}  # a day longer: elsewhere it may still be the last day
    rows = {b.name: b for b in frappe.get_all("LMS Batch", fields=["name", "title", "start_date", "start_time", "end_date"], order_by="start_date, title", ignore_permissions=True) if not b.end_date or str(b.end_date) >= since}
    for name in frappe.get_all("LMS Batch Enrollment", {"member": user}, pluck="batch", ignore_permissions=True):
        if name in rows: open_[name] = False
    teaches = [n for n in rows if teaches_in(user, n)]
    for name in teaches:
        if name in rows: open_[name] = True
    return [(rows[n], open_[n]) for n in rows if n in open_]


def number(user):
    """this person's number on the class server: it stands beside their answers there instead of a name or an address, and only the LMS can turn it back"""
    return hmac.new(frappe.conf.class_server_key.encode(), b"who " + user.encode(), hashlib.sha256).hexdigest()[:24]


def entries(user):
    """what this person can press Join or Teach for: their own classes and those of their children. {row, teacher, student, state}; only adult and signed may go in"""
    out = [frappe._dict(row=r, teacher=t, student=user, child=False) for r, t in my_classes(user)]
    for c in consent.children(user): out += [frappe._dict(row=r, teacher=False, student=c, child=True) for r, t in my_classes(c) if not t]
    state = consent.states({e.student for e in out if not e.teacher})
    for e in out:
        e.state = "adult" if e.teacher else state[e.student].state
        e.open = e.state in ("adult", "signed")
        e.who = number(e.student)
        e.name = frappe.db.get_value("User", e.student, "full_name") or "Student"
    return out


def link(e):
    """the address of the live class for an entry that is open"""
    if not e.open: raise frappe.PermissionError
    from speak_class.live import next_class
    who = {"class": e.row.name, "title": e.row.title, "name": e.name, "teacher": e.teacher, "id": e.who, "made": int(time.time()), "until": int(time.time()) + HOURS * 3600}
    if e.teacher: who.update(rec=bool(frappe.db.get_value("LMS Batch", e.row.name, "class_record")), plan=(next_class(e.row.name, 60) or {}).get("no") or 0)  # whether it is recorded, and which class the slides open
    d = base64.urlsafe_b64encode(json.dumps(who, ensure_ascii=False).encode()).decode().rstrip("=")
    return f"{frappe.conf.class_server_url}/trial/lms?d={d}&s={signed(d)}"


def signed(d):
    return hmac.new(frappe.conf.class_server_key.encode(), d.encode(), hashlib.sha256).hexdigest()


@frappe.whitelist(allow_guest=True, methods=["POST"])
def still(d, s):
    """asked by the class server each time a pass is used: may this person still go in? A pass from before a withdrawal, or from before the student left the class, is then worth nothing"""
    if not hmac.compare_digest(signed(str(d)).encode(), str(s).encode()): raise frappe.PermissionError
    w = json.loads(base64.urlsafe_b64decode(d + "=" * (-len(d) % 4)))
    if w["teacher"]: return any(number(u) == w["id"] and teaches_in(u, w["class"]) for u in frappe.get_all("User", {"enabled": 1, "name": ["not like", "%@children.example.com"]}, pluck="name", ignore_permissions=True))
    people = frappe.get_all("LMS Batch Enrollment", {"batch": w["class"]}, pluck="member", ignore_permissions=True)
    user = next((u for u in people if number(u) == w["id"]), None)
    return bool(user and frappe.db.get_value("User", user, "enabled") and consent.allowed(user))


@frappe.whitelist(allow_guest=True, methods=["POST"])
def hello(d, s):
    """the class server asks whether the two still have the same key"""
    if not hmac.compare_digest(signed(str(d)).encode(), str(s).encode()): raise frappe.PermissionError
    return "hello"
