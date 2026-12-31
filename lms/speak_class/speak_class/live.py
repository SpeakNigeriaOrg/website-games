"""A live class on our own class server, planned in the LMS like a Zoom or Google Meet class but with neither.
The LMS then shows it, with its Join button, on the home page of the class's students and teachers."""
from datetime import datetime, timedelta
from urllib.parse import quote
from zoneinfo import ZoneInfo

import frappe
from lms.lms.doctype.lms_live_class.lms_live_class import LMSLiveClass


class LiveClass(LMSLiveClass):
    @property
    def ours(self):
        return bool(self.batch_name) and not self.zoom_account and not self.google_meet_account

    def before_insert(self):
        if self.ours:
            self.conferencing_provider = None
            self.timezone = self.timezone or frappe.utils.get_system_timezone()
            self.start_url = self.join_url = frappe.utils.get_url("/live_class?go=" + quote(self.batch_name))

    def after_insert(self):
        # the LMS would insist on a Google Calendar here; ours needs none
        if not self.ours: super().after_insert()


def next_start(batch):
    """when the next class of this batch starts, in seconds since 1970 (each person's own page turns it into their own time), or None"""
    now, best = datetime.now(ZoneInfo("UTC")), None
    for c in frappe.get_all("LMS Live Class", {"batch_name": batch, "date": [">=", frappe.utils.add_days(frappe.utils.nowdate(), -1)]}, ["date", "time", "duration", "timezone"], order_by="date, time", limit=4, ignore_permissions=True):
        start = (datetime.combine(c.date, datetime.min.time()) + c.time).replace(tzinfo=ZoneInfo(c.timezone or frappe.utils.get_system_timezone()))
        if start + timedelta(minutes=c.duration or 30) > now: best = min(best or start, start)
    return best and int(best.timestamp())
