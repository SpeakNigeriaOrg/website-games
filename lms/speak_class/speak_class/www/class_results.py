from urllib.parse import quote

import frappe
from speak_class.results import grid, one, taught

no_cache = 1


def get_context(context):
    user, f = frappe.session.user, frappe.form_dict
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/class_results")
        raise frappe.Redirect(302)
    context.classes = mine = taught(user)
    context.batch = batch = f.get("class") if f.get("class") in mine else next(iter(mine), None)
    context.on = batch in (frappe.conf.class_results_batches or [])
    context.student = None
    if not batch: return
    context.held, context.people = grid(batch)
    context.student = next((p for p in context.people if p["id"] == f.get("student")), None)
    if context.student: context.lessons, context.again = one(batch, context.student["id"])
