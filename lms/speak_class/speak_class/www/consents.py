from urllib.parse import quote

import frappe
from speak_class import consent
from speak_class.results import taught

from speak_class.home import CONTACT

no_cache = 1
WORDS = {"missing": "Not signed", "withdrawn": "Withdrawn", "again": "Has to sign the new version", "signed": "Signed", "adult": "Adult, no form needed"}


def get_context(context):
    context.contact = CONTACT
    """who has signed: a teacher sees their own classes, a moderator everybody, also the children without a class"""
    user = frappe.session.user
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/consents")
        raise frappe.Redirect(302)
    context.moderator = "Moderator" in frappe.get_roles(user)
    context.lists = []
    classes = taught(user)
    placed = set()
    for batch, title in classes.items():
        people = frappe.get_all("LMS Batch Enrollment", {"batch": batch}, pluck="member", ignore_permissions=True)
        placed |= set(people)
        context.lists.append({"title": title, "rows": rows(people)})
    if context.moderator:
        rest = [s for s in frappe.get_all("Class Learner", {"adult": 0}, pluck="student", ignore_permissions=True) if s not in placed]
        if rest: context.lists.append({"title": "Not in a class yet", "rows": rows(rest)})
    form = consent.current()
    context.form = form and {"version": form.version, "draft": form.draft}


def rows(students):
    state, order = consent.states(students), list(WORDS)
    name = lambda u: u and (frappe.db.get_value("User", u, "full_name") or u)
    out = [{"name": name(s), "guardian": name(v.guardian), "ok": v.state in ("adult", "signed"), "state": WORDS[v.state], "at": v.at, "consent": v.consent, "o": order.index(v.state)} for s, v in state.items()]
    return sorted(out, key=lambda r: (r["o"], r["name"] or ""))
