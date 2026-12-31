import frappe
from frappe.model.document import Document


class ClassConsentForm(Document):
    def before_insert(self):
        self.version = (frappe.db.sql("select max(version) from `tabClass Consent Form`")[0][0] or 0) + 1

    def validate(self):
        before = self.get_doc_before_save()
        if before and self.used() and (before.wording, before.draft, before.sign_again, before.version) != (self.wording, self.draft, self.sign_again, self.version):
            frappe.throw("This version has been signed and stays as it is. Make a new version for the new wording.")

    def on_trash(self):
        if self.used(): frappe.throw("This version has been signed and has to be kept.")

    def used(self):
        return frappe.db.exists("Class Consent", {"version": self.version})
