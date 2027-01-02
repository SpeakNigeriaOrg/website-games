"""The parents' consent form. Without a signed form that is in force a child does not get into a live class (handoff.py) and no answers of theirs are kept (results.py).
Class Learner: a student, with their parent or guardian, or marked as an adult by the staff. Class Consent Form: the wording, one record for each version; the newest is in force. Class Consent: one signature, with a copy of the wording signed."""
import base64, binascii, io

import frappe
from frappe.utils import cint, now_datetime

MOST = 12  # children of one parent; more than this is a mistake or mischief
RELATIONS = ("Mother", "Father", "Legal guardian")


def current():
    """the form in force, or None"""
    return next(iter(frappe.get_all("Class Consent Form", fields=["name", "version", "draft", "wording"], order_by="version desc", limit=1, ignore_permissions=True)), None)


def counting():
    """the versions whose signatures count today: the newest, and those before it as long as nobody was asked to sign again"""
    out = set()
    for f in frappe.get_all("Class Consent Form", fields=["version", "sign_again"], order_by="version desc", ignore_permissions=True):
        out.add(f.version)
        if f.sign_again: break
    return out


def states(students):
    """{student: {state, guardian, consent, at, by}}; state is adult, signed, again (an earlier version), withdrawn or missing"""
    students = list(students)
    if not students: return {}
    good = counting()
    who = {l.student: l for l in frappe.get_all("Class Learner", {"student": ["in", students]}, ["student", "guardian", "adult"], ignore_permissions=True)}
    last, valid = {}, {}
    for c in frappe.get_all("Class Consent", {"student": ["in", students]}, ["name", "student", "version", "signed_at", "signed_name", "withdrawn_at", "creation"], order_by="creation", limit=0, ignore_permissions=True):
        last[c.student] = c
        if c.version in good and not c.withdrawn_at: valid[c.student] = c
    out = {}
    for s in students:
        l, c = who.get(s), valid.get(s) or last.get(s)
        state = "adult" if l and l.adult else "missing" if not c else "withdrawn" if c.withdrawn_at else "signed" if c.version in good else "again"
        out[s] = frappe._dict(state=state, guardian=l and l.guardian, consent=c and c.name, at=c and c.signed_at, by=c and c.signed_name)
    return out


def allowed(student):
    return states([student])[student].state in ("adult", "signed")


def children(user):
    """the students this person is the parent or guardian of"""
    if user == "Guest": return []
    return frappe.get_all("Class Learner", {"guardian": user, "adult": 0}, pluck="student", order_by="creation", ignore_permissions=True)


def is_child(user):
    return bool(frappe.db.exists("Class Learner", {"student": user, "adult": 0}))


def parent():
    """the signed-in person, who may act for their children"""
    user = frappe.session.user
    if user == "Guest" or is_child(user): frappe.throw("Please sign in as the parent.", frappe.PermissionError)
    return user


def clean(name):
    name = " ".join(str(name or "").split())
    if not 2 <= len(name) <= 80 or any(c in name for c in "<>{}\\/@") or not any(c.isalpha() for c in name): frappe.throw("Please write the full name.")
    return name


@frappe.whitelist(methods=["POST"])
def add_child(name):
    """a child without an address or a password: the parent goes in for them"""
    user, name = parent(), clean(name)
    if frappe.db.exists("LMS Batch Enrollment", {"member": user}): frappe.throw("This account belongs to a student. Please ask us for a parent's account.")
    mine = children(user)
    if len(mine) >= MOST: frappe.throw("Please write to us to add more children.")
    if name.casefold() in [str(frappe.db.get_value("User", c, "full_name")).casefold() for c in mine]: frappe.throw("This child is already here.")
    return make_child(user, name)


def make_child(user, name):
    first, _, rest = name.partition(" ")
    child = frappe.get_doc({"doctype": "User", "email": f"child-{frappe.generate_hash(length=16)}@children.example.com", "first_name": first, "last_name": rest, "user_type": "Website User", "send_welcome_email": 0})
    child.flags.no_welcome_mail = True
    child.insert(ignore_permissions=True)
    frappe.get_doc({"doctype": "Class Learner", "student": child.name, "guardian": user}).insert(ignore_permissions=True)
    return child.name


def drawn(signature):
    """the signature if it is a picture with something drawn on it"""
    signature = str(signature or "")
    head = "data:image/png;base64,"
    if signature.startswith(head) and len(signature) < 300000:
        try:
            from PIL import Image
            raw = base64.b64decode(signature[len(head):], validate=True)
            im = Image.open(io.BytesIO(raw), formats=["PNG"])
            if im.width <= 2000 and im.height <= 1000:
                ink = sum(im.convert("RGBA").getchannel("A").histogram()[128:])
                if ink > 150: return signature
        except (binascii.Error, OSError, ValueError, SyntaxError): pass
    frappe.throw("Please sign in the box with your finger or the mouse.")


@frappe.whitelist(methods=["POST"])
def sign(child, version, signed_name, relation, signature, agree=0):
    user, form = parent(), current()
    if child not in children(user): frappe.throw("This is not one of your children here.", frappe.PermissionError)
    if not form or cint(version) != form.version: frappe.throw("The form has changed. Please open it again and read the new one.")
    if not cint(agree): frappe.throw("Please tick that you have read the form and agree.")
    if relation not in RELATIONS: frappe.throw("Please choose who you are to the child.")
    signed_name, signature = clean(signed_name), drawn(signature)
    frappe.db.get_value("Class Learner", {"student": child}, "name", for_update=True)  # a double press waits here
    if states([child])[child].state == "signed": return "signed"
    doc = frappe.get_doc({"doctype": "Class Consent", "student": child, "child_name": frappe.db.get_value("User", child, "full_name"), "guardian": user, "signed_name": signed_name, "relation": relation, "how": "On screen", "signature": signature, "signed_at": now_datetime(), "version": form.version})
    doc.flags.on_screen = True
    doc.insert(ignore_permissions=True)
    return "signed"


@frappe.whitelist(methods=["POST"])
def withdraw(child):
    user = parent()
    if child not in children(user): frappe.throw("This is not one of your children here.", frappe.PermissionError)
    for name in frappe.get_all("Class Consent", {"student": child, "withdrawn_at": ["is", "not set"]}, pluck="name", ignore_permissions=True):
        doc = frappe.get_doc("Class Consent", name)
        doc.withdrawn_at = now_datetime()
        doc.save(ignore_permissions=True)
    return "withdrawn"


def first_form():
    """after_migrate: the draft to begin with, if there is no form yet"""
    if frappe.db.count("Class Consent Form"): return
    with open(frappe.get_app_path("speak_class", "consent_draft.md"), encoding="utf-8") as f:
        frappe.get_doc({"doctype": "Class Consent Form", "draft": 1, "sign_again": 1, "wording": f.read()}).insert(ignore_permissions=True)
