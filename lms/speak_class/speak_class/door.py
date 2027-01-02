"""A personal link that signs a parent, an adult learner or a teacher in without a password: for the first time on a phone, sent by the office in any way, e-mail or not.
It is good for 14 days and 5 times (a phone, a tablet, once inside WhatsApp by mistake). Opening the link only shows a page with a button: programs that look at links to make a preview use nothing up. Never for the office's own accounts."""
import hashlib, secrets

import frappe
from frappe.utils import add_days, now_datetime
from speak_class.home import home, staff

DAYS, TIMES = 14, 5


def print_(k): return hashlib.sha256(str(k).encode()).hexdigest()


def make(user):
    if staff(user) or not frappe.db.get_value("User", user, "enabled") or user.endswith("@children.example.com"): frappe.throw("This account needs its password.")
    k = secrets.token_urlsafe(24)
    frappe.get_doc({"doctype": "Class Door", "user": user, "door_print": print_(k), "until": add_days(now_datetime(), DAYS), "left": TIMES}).insert(ignore_permissions=True)
    return frappe.utils.get_url("/welcome?k=" + k)


def find(k, lock=False):
    d = frappe.db.get_value("Class Door", {"door_print": print_(k)}, ["name", "user", "until", "left"], as_dict=True, for_update=lock) if k else None
    return d if d and d.left > 0 and d.until > now_datetime() and not staff(d.user) and frappe.db.get_value("User", d.user, "enabled") else None


@frappe.whitelist(allow_guest=True, methods=["POST"])
def enter(k):
    d = find(k, lock=True)
    if not d: frappe.throw("This link does not work any more. Please ask us for a new one.")
    frappe.db.set_value("Class Door", d.name, "left", d.left - 1)
    frappe.local.login_manager.login_as(d.user)
    return "/" + home(d.user)


def tidy():
    frappe.db.delete("Class Door", {"until": ["<", now_datetime()]})
