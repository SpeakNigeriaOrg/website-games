from datetime import datetime, timedelta

import frappe
from frappe.utils import nowdate
from speak_class import consent
from speak_class.homework import reached
from speak_class.letters import can_write
from speak_class.backup import late
from speak_class.home import CONTACT
from speak_class.live import start
from speak_class.watch import outside

no_cache = 1


def get_context(context):
    user = frappe.session.user
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=/groups"
        raise frappe.Redirect(302)
    context.contact = CONTACT
    context.ok = "Moderator" in frappe.get_roles(user)
    if not context.ok: return
    context.token, context.mail, context.groups = frappe.sessions.get_csrf_token(), can_write(), []
    context.late = late()
    for b in frappe.get_all("LMS Batch", fields=["name", "title", "class_record", "class_keep_answers"], order_by="start_date desc", limit=0):
        people = frappe.get_all("LMS Batch Enrollment", {"batch": b.name}, ["member", "member_name"], order_by="member_name", limit=0)
        state = consent.states([p.member for p in people])
        planned = frappe.get_all("LMS Live Class", {"batch_name": b.name, "date": [">=", nowdate()]}, ["name", "title", "class_no", "date", "time", "timezone", "duration"], order_by="date, time", limit=0)
        teachers = [{"id": u, "name": frappe.db.get_value("User", u, "full_name"), "seen": bool(frappe.db.get_value("User", u, "last_login"))} for u in frappe.get_all("Course Instructor", {"parent": b.name, "parenttype": "LMS Batch"}, pluck="instructor")]
        rows = [{"id": p.member, "name": p.member_name, "parent": state[p.member].guardian and frappe.db.get_value("User", state[p.member].guardian, "full_name"), "door": state[p.member].guardian or p.member, "seen": bool(frappe.db.get_value("User", state[p.member].guardian or p.member, "last_login")), "ok": state[p.member].state in ("adult", "signed"), "can_rename": bool(state[p.member].guardian) and state[p.member].state != "signed"} for p in people]
        dates = [{"name": c.name, "title": c.title, "at": int(start(c).timestamp()), "day": str(c.date), "hour": (datetime.min + c.time).strftime("%H:%M"), "zone": c.timezone, "outside": outside(start(c), start(c) + timedelta(minutes=c.duration or 30))} for c in planned]
        # who cannot come to class yet, and why; one line for each person to write to
        todo = [{"id": t["id"], "name": t["name"], "why": "The teacher has not opened the class page yet."} for t in teachers if not t["seen"]]
        for d in dict.fromkeys(p["door"] for p in rows):
            kids = [p for p in rows if p["door"] == d]; wait = [p["name"] for p in kids if not p["ok"]]
            if not kids[0]["seen"]: todo.append({"id": d, "name": kids[0]["parent"] or kids[0]["name"], "why": ("Has not opened the class page yet" + (f", so the form for {' and '.join(wait)} is not signed." if wait else "."))})
            elif wait: todo.append({"id": d, "name": kids[0]["parent"] or kids[0]["name"], "why": f"Has not signed the form for {' and '.join(wait)}."})
        context.groups.append({**b, "reached": reached(b.name), "teachers": teachers, "people": rows, "planned": dates, "todo": todo, "outside": any(d["outside"] for d in dates)})
