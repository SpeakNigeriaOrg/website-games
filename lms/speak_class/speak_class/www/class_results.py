from urllib.parse import quote

import frappe
from speak_class.results import grid, kept_for, one, taught
from speak_class.homework import SLOTS, reached, stars, week_of
from speak_class.recordings import of

from speak_class.home import CONTACT

no_cache = 1


def get_context(context):
    context.contact = CONTACT
    user, f = frappe.session.user, frappe.form_dict
    if user == "Guest":
        frappe.local.flags.redirect_location = "/login?redirect-to=" + quote("/class_results")
        raise frappe.Redirect(302)
    context.classes = mine = taught(user)
    context.batch = batch = f.get("class") if f.get("class") in mine else next(iter(mine), None)
    context.on = bool(batch) and kept_for(batch)
    context.student = None
    if not batch: return
    context.held, context.people = grid(batch)
    week, got = week_of(reached(batch)), stars(batch)
    context.weeks, context.slots = list(range(week, max(-1, week - 6), -1)), SLOTS
    context.home = [{"name": p["name"], "cells": [got.get((p["id"], w), []) for w in context.weeks]} for p in context.people]
    context.films = of(batch)
    context.student = next((p for p in context.people if p["id"] == f.get("student")), None)
    if context.student: context.lessons, context.again = one(batch, context.student["id"])
