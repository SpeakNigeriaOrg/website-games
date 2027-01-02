from urllib.parse import quote

import frappe
from speak_class import consent
from speak_class.handoff import entries, link
from speak_class.homework import games, plan_url
from speak_class.live import next_class

no_cache = 1


def next_(e):
    n = next_class(e.row.name) or frappe._dict()
    return {"at": n.at, "next": n.title, "plan": plan_url(n.no) if e.teacher else None}


def get_context(context):
    user, f = frappe.session.user, frappe.form_dict
    batch = f.get("go")
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/live_class" + (f"?go={quote(batch)}" if batch else ""))
        raise frappe.Redirect(302)
    all_ = entries(user)
    if batch:
        # with ?who= one child of several; without it only if there is no choice to make
        found = [e for e in all_ if e.row.name == batch and (not f.get("who") or e.who == f.get("who"))]
        if len(found) == 1 and found[0].open:
            frappe.local.flags.redirect_location = link(found[0])
            raise frappe.Redirect(302)
        if len(found) == 1 and found[0].child:
            frappe.local.flags.redirect_location = "/family?child=" + quote(found[0].student)
            raise frappe.Redirect(302)
    context.title = "Live class"
    context.entries = [{"id": e.row.name, "title": e.row.title, "teacher": e.teacher, "child": e.child and e.name, "student": e.student, "who": e.who, "open": e.open, "state": e.state, **next_(e)} for e in all_]
    context.office = "Moderator" in frappe.get_roles(user)
    context.teaches = any(e.teacher for e in all_)
    context.parent = bool(consent.children(user))
    context.games = games(user)
