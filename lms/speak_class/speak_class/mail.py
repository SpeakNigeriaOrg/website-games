"""Letters to a child go to the parent or guardian: a child added on /family has no address of its own."""
import frappe


def to_guardians(doc, method=None):
    """before an Email Queue is written; so it holds for the LMS's own reminders too"""
    kept = []
    for r in doc.recipients:
        if r.recipient.endswith("@children.example.com"):
            to = frappe.db.get_value("Class Learner", {"student": r.recipient}, "guardian")
            if not to: continue
            r.recipient = to
        if r.recipient not in [k.recipient for k in kept]: kept.append(r)
    if not kept: doc.status = "Error"; doc.error = "Nobody to write to"  # it stays where it can be seen, and is not sent
    else: doc.recipients = kept
