"""Letters to families (a child's go to the parent, mail.py): the day before a class, and after every second class the games of the week. Once a day; nothing as long as the site has no address to write from."""
import frappe
from speak_class import consent
from speak_class.homework import LAST


def can_write():
    return bool(frappe.db.exists("Email Account", {"default_outgoing": 1, "enable_outgoing": 1}))


def to_group(batch, subject, text):
    """{name}: the student's"""
    people = frappe.get_all("LMS Batch Enrollment", {"batch": batch}, ["member", "member_name"], limit=0, ignore_permissions=True)
    state = consent.states([p.member for p in people])
    for p in people:
        more = "" if state[p.member].state in ("adult", "signed") else "<p><b>The consent form is not signed yet.</b> Please sign it first, or the class will not open.</p>"
        child = state[p.member].state != "adult"
        frappe.sendmail(recipients=[p.member], subject=subject, message=text.replace("{name}", frappe.utils.escape_html(p.member_name or "")) + more + f'<p><a href="{frappe.utils.get_url("/family" if child else "/live_class")}">Open your class page</a></p>')


def daily():
    if not can_write(): return
    from speak_class.live import when
    today = frappe.utils.nowdate()
    for c in frappe.get_all("LMS Live Class", {"date": frappe.utils.add_days(today, 1)}, ["title", "batch_name", "date", "time", "timezone"], order_by="time", limit=0, ignore_permissions=True):
        if c.batch_name: to_group(c.batch_name, f"Tomorrow: {c.title}", f"<p>{{name}} has a live class tomorrow: {when(c)}.</p>")
    for c in frappe.get_all("LMS Live Class", {"date": frappe.utils.add_days(today, -1), "class_no": [">", 0]}, ["batch_name", "class_no"], limit=0, ignore_permissions=True):
        if c.class_no % 2 == 0 or c.class_no == LAST: to_group(c.batch_name, "New games to play at home", "<p>There are new games for {name}: about ten minutes, in any order and on any day. You do not need to speak Yorùbá.</p>")
