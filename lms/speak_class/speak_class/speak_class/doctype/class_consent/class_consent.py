import hashlib

import frappe
from frappe.model.document import Document
from speak_class import consent

KEPT = ("student", "child_name", "guardian", "signed_name", "relation", "how", "scan", "signature", "signed_at", "version", "was_draft", "wording", "fingerprint")


class ClassConsent(Document):
    def before_insert(self):
        """a paper is entered by the staff here; a signature on screen comes only by way of consent.sign"""
        if not self.flags.on_screen:
            self.how, self.signature = "On paper", None
            if not self.scan: frappe.throw("Please add a picture of the signed paper.")
        form = frappe.db.get_value("Class Consent Form", {"version": self.version} if self.version else {}, ["version", "draft", "wording"], as_dict=True, order_by="version desc")
        if not form: frappe.throw("There is no such version of the form.")
        self.version, self.was_draft, self.wording = form.version, form.draft, form.wording
        self.signed_at = self.signed_at or frappe.utils.now_datetime()
        self.withdrawn_at = self.withdrawn_by = None
        if frappe.db.exists("Class Consent", {"student": self.student, "withdrawn_at": [">=", self.signed_at]}): frappe.throw("The parent withdrew after this was signed. They have to sign again.")
        self.fingerprint = self.seal()

    def seal(self):
        return hashlib.sha256("\n".join(str(self.get(k) or "") for k in ("student", "child_name", "signed_name", "relation", "version", "wording", "signature", "scan")).encode()).hexdigest()

    def validate(self):
        if frappe.utils.get_datetime(self.signed_at) > frappe.utils.add_to_date(frappe.utils.now_datetime(), minutes=5): frappe.throw("It cannot be signed in the future.")
        before = self.get_doc_before_save()
        if not before: return
        same = lambda k: (frappe.utils.get_datetime(before.get(k)) == frappe.utils.get_datetime(self.get(k))) if k == "signed_at" else (before.get(k) or None) == (self.get(k) or None)
        if not all(same(k) for k in KEPT): frappe.throw("What was signed cannot be changed. Only the withdrawal can be entered.")
        if before.withdrawn_at and str(before.withdrawn_at) != str(self.withdrawn_at): frappe.throw("A withdrawal cannot be undone. The parent signs the form again.")
        if self.withdrawn_at and not before.withdrawn_at: self.withdrawn_by = frappe.session.user

    def on_update(self):
        """a parent withdraws for the child, not for one sheet of paper"""
        if self.withdrawn_at: frappe.db.set_value("Class Consent", {"student": self.student, "withdrawn_at": ["is", "not set"], "name": ["!=", self.name]}, {"withdrawn_at": self.withdrawn_at, "withdrawn_by": frappe.session.user})
