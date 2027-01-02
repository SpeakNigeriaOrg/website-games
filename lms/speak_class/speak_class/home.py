"""One page for each kind of person: families /family, teachers /live_class, the office /groups. Whoever is not staff never sees the LMS's or Frappe's own pages."""
import frappe
from werkzeug.utils import redirect

CONTACT = "membership@speaknigeria.org"
THEIRS = ("lms", "me", "apps", "desk", "app", "edit-profile", "courses", "batches")  # Frappe's and the LMS's own pages


def staff(user):
    return bool({"Moderator", "System Manager"} & set(frappe.get_roles(user)))


def teaches(user):
    from speak_class.handoff import my_classes
    return any(t for _, t in my_classes(user))


def home(user=None):
    user = user or frappe.session.user
    if user == "Guest": return "login"
    return "groups" if "Moderator" in frappe.get_roles(user) else "live_class" if teaches(user) else "family"


class Away:
    """a page renderer: sends families and teachers who stray into the LMS back to their own page"""
    def __init__(self, path, http_status_code=None): self.path = (frappe.local.request.path if getattr(frappe.local, "request", None) else path or "").strip("/")  # as it was asked for: Frappe has already turned /lms/… into something else
    def can_render(self):
        user = frappe.session.user
        if user == "Guest" or self.path.split("/")[0] not in THEIRS: return False
        return not staff(user) or (self.path == "lms" and "Moderator" in frappe.get_roles(user))  # signing in leads the office there; the pages below stay open to it
    def render(self): return redirect("/" + home())
