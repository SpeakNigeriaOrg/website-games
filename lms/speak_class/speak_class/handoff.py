"""Who may go into which live class, and the signed pass that the class server (bbb/server/trial.py) accepts.
A batch of the LMS is a class. Its students go in as students, its instructors and the moderators of the LMS as teachers.
site_config.json: class_server_url, class_server_key (the same key is on the class server and nowhere else)."""
import base64, hashlib, hmac, json, time
import frappe

HOURS = 4  # so long the pass lets the same person back in, for example after the connection was lost


def my_classes(user):
    """[(batch, title, teacher?)] of this person, those that are not over"""
    if user == "Guest": return []
    today, open_ = frappe.utils.nowdate(), {}
    rows = {b.name: b for b in frappe.get_all("LMS Batch", fields=["name", "title", "start_date", "start_time", "end_date"], order_by="start_date, title", ignore_permissions=True) if not b.end_date or str(b.end_date) >= today}
    for name in frappe.get_all("LMS Batch Enrollment", {"member": user}, pluck="batch", ignore_permissions=True):
        if name in rows: open_[name] = False
    teaches = rows if "Moderator" in frappe.get_roles(user) else frappe.get_all("Course Instructor", {"instructor": user, "parenttype": "LMS Batch"}, pluck="parent", ignore_permissions=True)
    for name in teaches:
        if name in rows: open_[name] = True
    return [(rows[n], open_[n]) for n in rows if n in open_]


def number(user):
    """this person's number on the class server: it stands beside their answers there instead of a name or an address, and only the LMS can turn it back"""
    return hmac.new(frappe.conf.class_server_key.encode(), b"who " + user.encode(), hashlib.sha256).hexdigest()[:24]


def link(user, batch):
    """the address of the live class for this person, or None if the class is not theirs"""
    for row, teacher in my_classes(user):
        if row.name != batch: continue
        who = {"class": row.name, "title": row.title, "name": frappe.db.get_value("User", user, "full_name") or "Student", "teacher": teacher, "id": number(user), "until": int(time.time()) + HOURS * 3600}
        d = base64.urlsafe_b64encode(json.dumps(who, ensure_ascii=False).encode()).decode().rstrip("=")
        s = hmac.new(frappe.conf.class_server_key.encode(), d.encode(), hashlib.sha256).hexdigest()
        return f"{frappe.conf.class_server_url}/trial/lms?d={d}&s={s}"
