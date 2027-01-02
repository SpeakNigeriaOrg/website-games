"""The recorded classes. The class server makes the film by itself after each class (bbb/server/film.py), puts it into private storage (storage.py) and tells it here; families of the group and its teachers open it with an address good for four hours.
Three months after a group has finished, its films are deleted (daily)."""
import base64, hmac, json, time
from datetime import datetime
from urllib.parse import urlencode
from zoneinfo import ZoneInfo

import frappe
from speak_class import storage
from speak_class.handoff import HOURS, entries, number, signed
from speak_class.homework import LAST, key, reached

MONTHS = 3  # so long after the end of the course


def told(d, s):
    if not hmac.compare_digest(signed(str(d)).encode(), str(s).encode()): raise frappe.PermissionError
    return json.loads(d)


@frappe.whitelist(allow_guest=True, methods=["POST"])
def take(d, s):
    """a film is ready"""
    w = told(d, s)
    if not frappe.db.exists("LMS Batch", w["class"]): return False
    old = frappe.db.exists("Class Recording", {"film": w["film"]})
    if old and w.get("stored"): frappe.db.set_value("Class Recording", old, "stored", 1)
    if old: return True
    nos = ", ".join(str(int(n)) for n in w.get("classes") or [])[:60]
    frappe.get_doc({"doctype": "Class Recording", "batch": w["class"], "film": w["film"], "classes": nos, "seconds": int(w["seconds"]), "stored": int(bool(w.get("stored"))),
        "held_at": datetime.fromtimestamp(w["at"] / 1000, ZoneInfo(frappe.utils.get_system_timezone())).replace(tzinfo=None)}).insert(ignore_permissions=True)
    return True


@frappe.whitelist(allow_guest=True, methods=["POST"])
def gone(d, s):
    """which of these films are to be deleted: only those that somebody has marked. A film that is not known here is kept"""
    films = told(d, s).get("films") or []
    return frappe.get_all("Class Recording", {"film": ["in", films], "remove": 1}, pluck="film", ignore_permissions=True) if films else []


def of(batch, limit=100):
    return frappe.get_all("Class Recording", {"batch": batch, "remove": 0}, ["name", "film", "held_at", "classes", "seconds"], order_by="held_at desc", limit=limit, ignore_permissions=True)


def link(user, name):
    """the address of a film, for somebody who may see it: a teacher of the group, an adult in it, or a parent with a signed child in it"""
    r = frappe.db.get_value("Class Recording", {"name": name, "remove": 0}, ["batch", "film", "stored"], as_dict=True)
    if not r or not any(e.open and e.row.name == r.batch for e in entries(user)): return None
    if r.stored and frappe.conf.class_games_url:
        return frappe.conf.class_games_url.replace("/weekly/", "/slides/replay.html") + "?" + urlencode({"p": key(id=number(user)) or ""}) + "#" + urlencode({"film": storage.address(r.film + ".mp4", HOURS), "slides": storage.address(r.film + ".json", HOURS)})
    now = int(time.time())
    d = base64.urlsafe_b64encode(json.dumps({"film": r.film, "id": number(user), "made": now, "until": now + HOURS * 3600}).encode()).decode().rstrip("=")
    return f"{frappe.conf.class_server_url}/trial/watch?d={d}&s={signed(d)}"


def finished(batch):
    """the day on which a group was finished: that of its last class, once class 91 is over, or once the end date of the batch has passed without a class planned; None before"""
    last = next(iter(frappe.get_all("LMS Live Class", {"batch_name": batch}, pluck="date", order_by="date desc", limit=1, ignore_permissions=True)), None)
    end, today = frappe.db.get_value("LMS Batch", batch, "end_date"), frappe.utils.getdate()
    if last and last >= today: return None
    if reached(batch) >= LAST and last: return last
    return max(filter(None, [last, end])) if end and end < today else None


def daily():
    """deletes what is marked, and marks what is old enough. Azure keeps a deleted film seven days more, for a mistake"""
    today = frappe.utils.getdate()
    for batch in set(frappe.get_all("Class Recording", {"remove": 0}, pluck="batch", limit=0)):
        end = finished(batch)
        if end and frappe.utils.add_months(end, MONTHS) < today:
            for name in frappe.get_all("Class Recording", {"batch": batch, "remove": 0}, pluck="name", limit=0): frappe.db.set_value("Class Recording", name, "remove", 1)
    for r in frappe.get_all("Class Recording", {"remove": 1, "stored": 1}, ["name", "film"], limit=0):
        try: storage.delete(r.film + ".mp4"); storage.delete(r.film + ".json"); frappe.db.set_value("Class Recording", r.name, "stored", 0)
        except Exception: frappe.log_error("A recording could not be deleted from the storage", frappe.get_traceback())
