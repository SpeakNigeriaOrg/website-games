import frappe
from frappe.model.document import Document


class ClassLearner(Document):
    def validate(self):
        if self.guardian and self.guardian == self.student: frappe.throw("Somebody else has to be the parent or guardian.")
        if self.guardian and frappe.db.exists("Class Learner", {"student": self.guardian, "adult": 0}): frappe.throw("This parent or guardian is entered as a child.")
        if not self.adult and frappe.db.exists("Class Learner", {"guardian": self.student}): frappe.throw("This person is entered as a parent. Tick “Is an adult” if they learn too.")
