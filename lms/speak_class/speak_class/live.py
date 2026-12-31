"""A live class on our own class server, planned in the LMS like a Zoom or Google Meet class but with neither.
The LMS then shows it, with its Join button, on the home page of the class's students and teachers."""
from datetime import datetime, timedelta
from urllib.parse import quote
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

import frappe
from lms.lms.doctype.lms_live_class.lms_live_class import LMSLiveClass


class LiveClass(LMSLiveClass):
    @property
    def ours(self):
        return bool(self.batch_name) and not self.zoom_account and not self.google_meet_account

    def validate(self):
        if self.ours:
            self.conferencing_provider = None
            self.timezone = self.timezone or frappe.utils.get_system_timezone()
            if not zone(self.timezone): frappe.throw("The time zone has to be one like America/Chicago or Africa/Lagos.")
            self.start_url = self.join_url = frappe.utils.get_url("/live_class?go=" + quote(self.batch_name))  # each time: the class may have moved to another batch
        super().validate()

    def on_update(self):
        super().on_update()
        if self.ours and self.get_doc_before_save() and (self.has_value_changed("date") or self.has_value_changed("time")): tell(self, "moved")

    def on_trash(self):
        if self.ours and str(self.date) >= frappe.utils.nowdate(): tell(self, "cancelled")

    def after_insert(self):
        # the LMS would insist on a Google Calendar here; ours needs none
        if not self.ours: super().after_insert()


def zone(name):
    """a time zone as the world calls it; "CST" and the like are not one"""
    try: return ZoneInfo(name) if "/" in name else None
    except (ZoneInfoNotFoundError, ValueError): return None


def tell(live, what):
    """a class that was moved or cancelled: a letter to every student, for a child to the parent (mail.py). As long as the site has no address to write from, nobody is written to"""
    if not frappe.db.exists("Email Account", {"default_outgoing": 1, "enable_outgoing": 1}): return
    title, z = frappe.utils.escape_html(live.title), live.timezone.split("/")[-1].replace("_", " ")
    when = f"{frappe.utils.formatdate(live.date, 'EEEE, d MMMM')}, {frappe.utils.format_time(live.time, 'HH:mm')} ({z} time)"
    text = f"<p>The class “{title}” is now on {when}.</p>" if what == "moved" else f"<p>The class “{title}” on {when} is cancelled.</p>"
    for m in frappe.get_all("LMS Batch Enrollment", {"batch": live.batch_name}, pluck="member", ignore_permissions=True):
        frappe.sendmail(recipients=[m], subject=f"{live.title}: {'a new time' if what == 'moved' else 'cancelled'}", message=text + f'<p><a href="{frappe.utils.get_url("/live_class")}">See the next classes</a></p>')


def next_start(batch):
    """when the next class of this batch starts, in seconds since 1970 (each person's own page turns it into their own time), or None"""
    now, best = datetime.now(ZoneInfo("UTC")), None
    for c in frappe.get_all("LMS Live Class", {"batch_name": batch, "date": [">=", frappe.utils.add_days(frappe.utils.nowdate(), -1)]}, ["date", "time", "duration", "timezone"], order_by="date, time", limit=4, ignore_permissions=True):
        start = (datetime.combine(c.date, datetime.min.time()) + c.time).replace(tzinfo=zone(c.timezone or "") or ZoneInfo(frappe.utils.get_system_timezone()))
        if start + timedelta(minutes=c.duration or 30) > now: best = min(best or start, start)
    return best and int(best.timestamp())
