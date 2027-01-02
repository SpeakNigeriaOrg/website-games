"""after_migrate: the few fields of ours on the LMS's own records, and the LMS's class reminder switched off (letters.py writes instead: the LMS's goes out on the day itself and says "tomorrow")"""
import frappe
from frappe.custom.doctype.custom_field.custom_field import create_custom_fields


def fields():
    create_custom_fields({
        "LMS Live Class": [{"fieldname": "class_no", "fieldtype": "Int", "label": "Class number (1 to 91)", "insert_after": "title", "non_negative": 1, "in_list_view": 1,
            "description": "Which class of the course this is. The homework, the lesson plan and the slides follow it."}],
        "LMS Batch": [{"fieldname": "class_keep_answers", "fieldtype": "Check", "label": "Keep the answers of the live classes", "insert_after": "end_date"},
            {"fieldname": "class_record", "fieldtype": "Check", "label": "Record the live classes", "insert_after": "class_keep_answers"}]}, update=True)
    for job in frappe.get_all("Scheduled Job Type", {"method": "lms.lms.doctype.lms_live_class.lms_live_class.send_live_class_reminder"}, pluck="name"): frappe.db.set_value("Scheduled Job Type", job, "stopped", 1)
