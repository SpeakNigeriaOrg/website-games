"""Every night a copy of the learning site off its own disk: the database, the files and the settings (without them the copy could not be read back), into a private container of their own beside the films.
Kept: the last 14, and the first of each month for a year. If a night fails, it is in the Error Log and on /groups."""
import os
from datetime import date

import frappe, requests
from speak_class.storage import head

KEEP, MONTHS = 14, 365


def place(): return frappe.conf.class_film_store.rstrip("/").rsplit("/", 1)[0] + "/site-backups"


def put(name, path):
    size = os.path.getsize(path)
    with open(path, "rb") as f:
        r = requests.put(f"{place()}/{name}", data=f, headers={**head(), "x-ms-blob-type": "BlockBlob", "Content-Length": str(size)}, timeout=1800)
    r.raise_for_status()
    got = requests.head(f"{place()}/{name}", headers=head(), timeout=30)
    if int(got.headers.get("Content-Length") or -1) != size: raise OSError(f"{name}: not all of it arrived")


def there():
    """the names of all copies"""
    from xml.etree import ElementTree
    out, more = [], ""
    while True:
        r = requests.get(place(), params={"restype": "container", "comp": "list", **({"marker": more} if more else {})}, headers=head(), timeout=30); r.raise_for_status()
        x = ElementTree.fromstring(r.content); out += [n.text for n in x.iter("Name")]; more = x.findtext("NextMarker")
        if not more: return out


def old(names, today):
    """those that may go: the day stands first in each name"""
    out = []
    for n in names:
        try: d = date.fromisoformat(n.split("/")[0])
        except ValueError: continue  # not one of ours
        if (today - d).days > (MONTHS if d.day == 1 else KEEP): out.append(n)
    return out


def daily():
    if not frappe.conf.class_film_store: return
    try:
        from frappe.utils.backups import new_backup
        b, day = new_backup(ignore_files=False, force=True), frappe.utils.nowdate()
        for p in (b.backup_path_db, b.backup_path_files, b.backup_path_private_files, b.backup_path_conf):
            if p and os.path.exists(p): put(f"{day}/{os.path.basename(p)}", p)
        names = there()
        if not any(n.startswith(day) and "database" in n for n in names): raise OSError("the database is missing in the copy")
        for n in old(names, frappe.utils.getdate()): requests.delete(f"{place()}/{n}", headers=head(), timeout=30).raise_for_status()
        frappe.db.set_default("class_backup", day)
    except Exception: frappe.log_error("The nightly copy of the site failed", frappe.get_traceback())
    frappe.db.commit()


def late():
    """the day of the last good copy if that is more than two days ago"""
    d = frappe.db.get_default("class_backup")
    return (d or "never") if not d or frappe.utils.date_diff(frappe.utils.nowdate(), d) > 2 else None
