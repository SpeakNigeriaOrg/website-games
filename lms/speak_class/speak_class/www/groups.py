import frappe
from frappe.utils import nowdate
from speak_class import consent
from speak_class.homework import reached
from speak_class.letters import can_write
from speak_class.live import start

no_cache = 1


def get_context(context):
    user = frappe.session.user
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=/groups"
        raise frappe.Redirect(302)
    context.ok = "Moderator" in frappe.get_roles(user)
    if not context.ok: return
    context.token, context.mail, context.groups = frappe.sessions.get_csrf_token(), can_write(), []
    for b in frappe.get_all("LMS Batch", fields=["name", "title", "class_record", "class_keep_answers"], order_by="start_date desc", limit=0):
        people = frappe.get_all("LMS Batch Enrollment", {"batch": b.name}, ["member", "member_name"], order_by="member_name", limit=0)
        state = consent.states([p.member for p in people])
        planned = frappe.get_all("LMS Live Class", {"batch_name": b.name, "date": [">=", nowdate()]}, ["name", "title", "class_no", "date", "time", "timezone"], order_by="date, time", limit=0)
        context.groups.append({**b, "reached": reached(b.name), "teachers": [frappe.db.get_value("User", u, "full_name") for u in frappe.get_all("Course Instructor", {"parent": b.name, "parenttype": "LMS Batch"}, pluck="instructor")],
            "people": [{"name": p.member_name, "parent": state[p.member].guardian, "ok": state[p.member].state in ("adult", "signed")} for p in people],
            "planned": [{"name": c.name, "title": c.title, "at": int(start(c).timestamp())} for c in planned]})
