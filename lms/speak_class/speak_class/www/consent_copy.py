from urllib.parse import quote

import frappe

no_cache = 1


def get_context(context):
    """a signed form as it was signed: for the parent who signed it, and for the moderators"""
    user, name = frappe.session.user, str(frappe.form_dict.get("id") or "")
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/consent_copy?id=" + quote(name))
        raise frappe.Redirect(302)
    c = frappe.db.get_value("Class Consent", {"name": name}, "*", as_dict=True) if name else None
    context.c = c if c and (c.guardian == user or "Moderator" in frappe.get_roles(user)) else None
    context.wording = frappe.utils.md_to_html(context.c.wording) if context.c else ""
