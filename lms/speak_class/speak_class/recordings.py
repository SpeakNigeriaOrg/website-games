"""The recorded classes. The class server makes the film by itself after each class (bbb/server/film.py), keeps it, and tells it here; families of the group and its teachers open it with a pass signed for four hours."""
import base64, hmac, json, time
from datetime import datetime
from zoneinfo import ZoneInfo

import frappe
from speak_class import consent
from speak_class.handoff import HOURS, entries, number, signed


def told(d, s):
    if not hmac.compare_digest(signed(str(d)).encode(), str(s).encode()): raise frappe.PermissionError
    return json.loads(d)


@frappe.whitelist(allow_guest=True, methods=["POST"])
def take(d, s):
    """a film is ready"""
    w = told(d, s)
    if not frappe.db.exists("LMS Batch", w["class"]): return False
    if frappe.db.exists("Class Recording", {"film": w["film"]}): return True
    nos = ", ".join(str(int(n)) for n in w.get("classes") or [])[:60]
    frappe.get_doc({"doctype": "Class Recording", "batch": w["class"], "film": w["film"], "classes": nos, "seconds": int(w["seconds"]),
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
    r = frappe.db.get_value("Class Recording", {"name": name, "remove": 0}, ["batch", "film"], as_dict=True)
    if not r or not any(e.open and e.row.name == r.batch for e in entries(user)): return None
    now = int(time.time())
    d = base64.urlsafe_b64encode(json.dumps({"film": r.film, "id": number(user), "made": now, "until": now + HOURS * 3600}).encode()).decode().rstrip("=")
    return f"{frappe.conf.class_server_url}/trial/watch?d={d}&s={signed(d)}"
