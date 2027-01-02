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
        if self.ours and str(self.date) >= frappe.utils.nowdate():
            tell(self, "cancelled")
            if self.class_no: close_up(self)

    def send_same_day_reminders(self): pass  # letters.py writes the day before, and tell() when a class moves

    def after_insert(self):
        # the LMS would insist on a Google Calendar here; ours needs none
        if not self.ours: super().after_insert()


def zone(name):
    """a time zone as the world calls it; "CST" and the like are not one"""
    try: return ZoneInfo(name) if "/" in name else None
    except (ZoneInfoNotFoundError, ValueError): return None


def close_up(live):
    """a class that is cancelled is not lost: the next date takes its number, and so on. The course then ends one class later (office.more)"""
    from speak_class.office import title
    for c in frappe.get_all("LMS Live Class", {"batch_name": live.batch_name, "class_no": [">", live.class_no], "date": [">=", live.date]}, ["name", "class_no"], limit=0, ignore_permissions=True):
        frappe.db.set_value("LMS Live Class", c.name, {"class_no": c.class_no - 1, "title": title(c.class_no - 1)})


def start(c):
    """when a planned class begins"""
    return (datetime.combine(c.date, datetime.min.time()) + c.time).replace(tzinfo=zone(c.timezone or "") or ZoneInfo(frappe.utils.get_system_timezone()))


def when(c):
    z = (c.timezone or frappe.utils.get_system_timezone()).split("/")[-1].replace("_", " ")
    return f"{frappe.utils.formatdate(c.date, 'EEEE, d MMMM')}, {frappe.utils.format_time(c.time, 'HH:mm')} ({z} time)"


def tell(live, what):
    """a class that was moved or cancelled: a letter to every student, for a child to the parent (mail.py). As long as the site has no address to write from, nobody is written to"""
    if not frappe.db.exists("Email Account", {"default_outgoing": 1, "enable_outgoing": 1}): return
    title = frappe.utils.escape_html(live.title)
    text = f"<p>The class “{title}” is now on {when(live)}.</p>" if what == "moved" else f"<p>The class “{title}” on {when(live)} is cancelled.</p>"
    for m in frappe.get_all("LMS Batch Enrollment", {"batch": live.batch_name}, pluck="member", ignore_permissions=True):
        frappe.sendmail(recipients=[m], subject=f"{live.title}: {'a new time' if what == 'moved' else 'cancelled'}", message=text + f'<p><a href="{frappe.utils.get_url("/live_class")}">See the next classes</a></p>')


def next_class(batch, grace=0):
    """the next class of this batch, or the one that is on (until so many minutes after its end: grace): {at, end, no, title}, or None. at: in seconds since 1970 (each person's own page turns it into their own time)"""
    now, best = datetime.now(ZoneInfo("UTC")), None
    for c in frappe.get_all("LMS Live Class", {"batch_name": batch, "date": [">=", frappe.utils.add_days(frappe.utils.nowdate(), -1)]}, ["date", "time", "duration", "timezone", "class_no", "title"], order_by="date, time", limit=4, ignore_permissions=True):
        at = start(c)
        if at + timedelta(minutes=(c.duration or 30) + grace) > now and (not best or at < best[0]): best = (at, c)
    return best and frappe._dict(at=int(best[0].timestamp()), end=int(best[0].timestamp()) + 60 * (best[1].duration or 30), no=best[1].class_no, title=best[1].title)


def next_start(batch):
    n = next_class(batch)
    return n and n.at
