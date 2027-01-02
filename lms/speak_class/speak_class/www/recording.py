from urllib.parse import quote

import frappe
from speak_class.home import CONTACT
from speak_class.recordings import link

no_cache = 1


def get_context(context):
    """leads on to the film on the class server"""
    context.contact = CONTACT
    user, name = frappe.session.user, str(frappe.form_dict.get("id") or "")
    if user == "Guest": to = "/login?redirect-to=" + quote("/recording?id=" + quote(name))
    else: to = link(user, name)
    if to:
        frappe.local.flags.redirect_location = to
        raise frappe.Redirect(302)
