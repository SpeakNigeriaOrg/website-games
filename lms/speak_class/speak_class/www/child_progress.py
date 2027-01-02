from urllib.parse import quote

import frappe
from speak_class.results import may_see, progress

from speak_class.home import CONTACT

no_cache = 1


def get_context(context):
    context.contact = CONTACT
    user, student = frappe.session.user, str(frappe.form_dict.get("student") or "")
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/child_progress?student=" + quote(student))
        raise frappe.Redirect(302)
    context.ok = may_see(user, student)
    if context.ok:
        context.name = frappe.db.get_value("User", student, "full_name")
        context.p = progress(student)
