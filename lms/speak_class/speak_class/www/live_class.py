from urllib.parse import quote

import frappe
from speak_class import consent
from speak_class.handoff import entries, link
from speak_class.home import CONTACT
from speak_class.homework import plan_url
from speak_class.live import next_class
from speak_class.watch import there

no_cache = 1


def go(to):
    frappe.local.flags.redirect_location = to
    raise frappe.Redirect(302)


def get_context(context):
    """the teacher's page; and with ?go= the way into a class for everybody"""
    user, f = frappe.session.user, frappe.form_dict
    batch = f.get("go")
    if user == "Guest": go("/login?redirect-to=" + quote("/live_class" + (f"?go={quote(batch)}" if batch else "")))
    all_, context.closed = entries(user), None
    if batch:
        # with ?who= one child of several; without it only if there is no choice to make
        found = [e for e in all_ if e.row.name == batch and (not f.get("who") or e.who == f.get("who"))]
        if len(found) == 1 and found[0].open:
            if there(): go(link(found[0]))
            context.closed = frappe._dict(teacher=found[0].teacher, again=f"/live_class?go={quote(batch)}&who={found[0].who}")
        elif len(found) == 1 and found[0].child: go("/family?child=" + quote(found[0].student))
    mine = [e for e in all_ if e.teacher]
    if not mine and not context.closed: go("/family")
    context.token, context.contact, context.office = frappe.sessions.get_csrf_token(), CONTACT, "Moderator" in frappe.get_roles(user)
    context.first, context.parent = frappe.db.get_value("User", user, "first_name"), any(not e.teacher for e in all_) or bool(consent.children(user))
    context.entries = []
    for e in mine:
        n = next_class(e.row.name, 60)
        people = frappe.get_all("LMS Batch Enrollment", {"batch": e.row.name}, ["member", "member_name"], order_by="member_name", limit=0, ignore_permissions=True)
        state = consent.states([p.member for p in people])
        context.entries.append({"id": e.row.name, "title": e.row.title, "who": e.who, "next": n, "plan": plan_url(n and n.no), "people": [{"name": p.member_name, "ok": state[p.member].state in ("adult", "signed")} for p in people]})
    context.entries.sort(key=lambda e: e["next"].at if e["next"] else float("inf"))  # the next one to teach stands first
