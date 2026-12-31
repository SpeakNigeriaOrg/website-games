from urllib.parse import quote

import frappe
from speak_class.handoff import link, my_classes
from speak_class.live import next_start

no_cache = 1


def get_context(context):
    user, batch = frappe.session.user, frappe.form_dict.get("go")
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/live_class" + (f"?go={quote(batch)}" if batch else ""))
        raise frappe.Redirect(302)
    if batch:
        to = link(user, batch)
        if to:
            frappe.local.flags.redirect_location = to
            raise frappe.Redirect(302)
    context.title = "Live class"
    context.classes = [{"id": b.name, "title": b.title, "teacher": t, "at": next_start(b.name)} for b, t in my_classes(user)]
