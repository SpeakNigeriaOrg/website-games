from urllib.parse import quote

import frappe
from speak_class import consent
from speak_class.handoff import entries
from speak_class.homework import games
from speak_class.live import next_start
from speak_class.recordings import of

no_cache = 1


def get_context(context):
    user, child = frappe.session.user, frappe.form_dict.get("child")
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/family" + (f"?child={quote(child)}" if child else ""))
        raise frappe.Redirect(302)
    context.title = "My children"
    context.token = frappe.sessions.get_csrf_token()
    context.is_child = consent.is_child(user)
    context.student = bool(frappe.db.exists("LMS Batch Enrollment", {"member": user}))
    mine = consent.children(user) if not context.is_child else []
    state, going = consent.states(mine), entries(user) if mine else []
    context.children = [{"id": c, "name": frappe.db.get_value("User", c, "full_name"), **state[c], "games": games(c), "classes": [{"id": e.row.name, "title": e.row.title, "who": e.who, "at": next_start(e.row.name), "films": of(e.row.name) if e.open else []} for e in going if e.student == c and e.child]} for c in mine]
    context.child = next((c for c in context.children if c["id"] == child), None)
    context.form = consent.current()
    context.wording = frappe.utils.md_to_html(context.form.wording) if context.form else ""
    context.relations = consent.RELATIONS
    context.parent_name = frappe.db.get_value("User", user, "full_name")
