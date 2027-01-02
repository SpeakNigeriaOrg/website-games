import frappe
from speak_class.door import find
from speak_class.home import CONTACT

no_cache = 1


def get_context(context):
    context.contact, context.k = CONTACT, str(frappe.form_dict.get("k") or "")
    d = find(context.k)
    context.name = d and frappe.db.get_value("User", d.user, "first_name")
    context.token = frappe.sessions.get_csrf_token() if frappe.session.user != "Guest" else ""
