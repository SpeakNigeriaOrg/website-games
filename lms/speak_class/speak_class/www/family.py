from urllib.parse import quote

import frappe
from speak_class import consent
from speak_class.handoff import entries
from speak_class.home import CONTACT, teaches
from speak_class.homework import games, ready_url
from speak_class.live import next_class
from speak_class.recordings import of

no_cache = 1


def get_context(context):
    """for a parent a card for each child; for an adult learner, or a student with an account of their own, one card"""
    user, child = frappe.session.user, frappe.form_dict.get("child")
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/family" + (f"?child={quote(child)}" if child else ""))
        raise frappe.Redirect(302)
    context.token, context.contact = frappe.sessions.get_csrf_token(), CONTACT
    context.first = frappe.db.get_value("User", user, "first_name")
    context.parent_name = frappe.db.get_value("User", user, "full_name")
    context.student = bool(frappe.db.exists("LMS Batch Enrollment", {"member": user}))
    context.may_add = not context.student and not consent.is_child(user)
    context.teaches, context.ready = teaches(user), ready_url(user)
    who = ([user] if context.student else []) + consent.children(user)
    state, going = consent.states(who), [e for e in entries(user) if not e.teacher] if who else []
    context.cards = [{"id": c, "me": c == user, "name": frappe.db.get_value("User", c, "full_name"), "first": frappe.db.get_value("User", c, "first_name"), **state[c], "open": state[c].state in ("signed", "adult"), "games": games(c),
        "classes": [{"id": e.row.name, "title": e.row.title, "who": e.who, "next": next_class(e.row.name, 60), "films": of(e.row.name) if e.open else []} for e in going if e.student == c]} for c in who]
    context.child = next((c for c in context.cards if c["id"] == child and not c["me"]), None)
    context.form = consent.current()
    context.wording = frappe.utils.md_to_html(context.form.wording) if context.form else ""
    context.relations = consent.RELATIONS
