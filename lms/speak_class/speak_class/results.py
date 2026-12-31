"""What the students answered in the live classes. The class server sends it (bbb/server/trial.py, deliver), signed with the shared key; it is kept as Class Answer, one for each question and student.
Kept only for the batches in class_results_batches of site_config.json: a class is added there once its families have agreed."""
import hashlib, hmac, json
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import frappe
from speak_class import consent
from speak_class.handoff import my_classes, number

OUTCOME = {True: "Right", False: "Wrong"}


@frappe.whitelist(allow_guest=True, methods=["POST"])
def take(d, s):
    good = hmac.new(frappe.conf.class_server_key.encode(), d.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(good.encode(), str(s).encode()): raise frappe.PermissionError
    told = json.loads(d); batch = told["class"]
    if batch not in (frappe.conf.class_results_batches or []): return {"kept": 0}
    people = {number(u): u for u in frappe.get_all("LMS Batch Enrollment", {"batch": batch}, pluck="member")}
    may = consent.states(people.values()); people = {n: u for n, u in people.items() if may[u].state in ("adult", "signed")}  # no form, or withdrawn: nothing is kept
    zone, kept = ZoneInfo(frappe.utils.get_system_timezone()), 0
    text = lambda v, n: str(v or "")[:n]
    for r in told["rows"]:
        user = people.get(r.get("who"))
        if not user or not r.get("key"): continue
        row = {"student": user, "batch": batch, "class_no": int(r.get("c") or 0), "class_title": text(r.get("title"), 140), "slide": int(r.get("slide") or 0), "game": text(r.get("kind"), 40),
            "outcome": "Here" if r.get("kind") == "here" else OUTCOME.get(r.get("right"), "Took part"), "asked": text(r.get("ask"), 500), "meaning": text(r.get("en"), 500), "gave": text(r.get("gave"), 140),
            "answered_at": datetime.fromtimestamp(r["at"] / 1000, zone).replace(tzinfo=None), "run": text(r["key"], 140).split("/")[0], "answer_key": hashlib.sha256((batch + "/" + r["key"]).encode()).hexdigest()[:40]}
        old = frappe.db.get_value("Class Answer", {"answer_key": row["answer_key"]}, ["name", "answered_at"], as_dict=True)
        if old:
            if old.answered_at <= row["answered_at"]: frappe.db.set_value("Class Answer", old.name, row)
        if r.get("kind") == "here": attended(user, batch, row["answered_at"])
        if not old: frappe.get_doc({"doctype": "Class Answer", **row}).insert(ignore_permissions=True)
        kept += 1
    return {"kept": kept}


def attended(user, batch, at):
    """the LMS's own attendance of the planned class that was on at this time, if one was: or it would count everybody as absent"""
    for c in frappe.get_all("LMS Live Class", {"batch_name": batch, "date": at.date()}, ["name", "date", "time", "duration"], ignore_permissions=True):
        start = datetime.combine(c.date, datetime.min.time()) + c.time; end = start + timedelta(minutes=c.duration or 30)
        if not start - timedelta(minutes=30) <= at <= end + timedelta(minutes=30) or frappe.db.exists("LMS Live Class Participant", {"live_class": c.name, "member": user}): continue
        frappe.get_doc({"doctype": "LMS Live Class Participant", "live_class": c.name, "member": user, "joined_at": at, "left_at": max(at, end), "duration": max(0, int((end - at).total_seconds() // 60))}).insert(ignore_permissions=True)
        frappe.db.set_value("LMS Live Class", c.name, "attendees", frappe.db.count("LMS Live Class Participant", {"live_class": c.name}))


def taught(user):
    """the batches whose answers this person may see: a teacher's own, and all of them for a moderator"""
    return {b.name: b.title for b, teacher in my_classes(user) if teacher}


def grid(batch):
    """the lessons held, and for each student how many answers were right in each"""
    rows = frappe.get_all("Class Answer", {"batch": batch}, ["student", "run", "class_no", "class_title", "outcome", "answered_at"], order_by="answered_at", limit=0, ignore_permissions=True)
    held, cells = {}, {}
    for r in rows:
        h = held.setdefault(r.run, {"no": 0, "title": "", "day": r.answered_at})
        if r.class_title: h["no"], h["title"] = r.class_no, r.class_title
        c = cells.setdefault((r.student, r.run), {"right": 0, "of": 0, "part": 0})
        if r.outcome in ("Right", "Wrong"): c["of"] += 1; c["right"] += r.outcome == "Right"
        elif r.outcome == "Took part": c["part"] += 1
    held = {k: v for k, v in held.items() if v["no"]}
    members = frappe.get_all("LMS Batch Enrollment", {"batch": batch}, ["member", "member_name"], order_by="member_name", ignore_permissions=True)
    return held, [{"id": m.member, "name": m.member_name or m.member, "cells": [cells.get((m.member, k)) for k in held]} for m in members]


def one(batch, student):
    """one student: every question, newest lesson first, and the words that went wrong most often"""
    rows = frappe.get_all("Class Answer", {"batch": batch, "student": student, "outcome": ["!=", "Here"]}, ["run", "class_no", "class_title", "slide", "outcome", "asked", "meaning", "gave", "answered_at"], order_by="answered_at", limit=0, ignore_permissions=True)
    lessons, words = {}, {}
    for r in rows:
        lessons.setdefault(r.run, {"no": r.class_no, "title": r.class_title, "day": r.answered_at, "rows": []})["rows"].append(r)
        if r.outcome in ("Right", "Wrong") and r.asked: words.setdefault(r.asked, [0, 0, r.meaning])[r.outcome == "Right"] += 1
    again = sorted(((a, w, r, en) for a, (w, r, en) in words.items() if w), key=lambda v: (v[2] - v[1], v[0]))
    return list(lessons.values())[::-1], again[:12]


def may_see(user, student):
    """a parent sees their own child; a teacher the students of their classes; a moderator everybody"""
    if user == "Guest" or not student: return False
    if student in consent.children(user) or "Moderator" in frappe.get_roles(user): return True
    mine = list(taught(user))
    return bool(mine and frappe.db.exists("LMS Batch Enrollment", {"batch": ["in", mine], "member": student}))


def progress(student):
    """how one student is getting on: each class they came to, oldest first; the words they know, and those to say again together"""
    rows = frappe.get_all("Class Answer", {"student": student}, ["batch", "run", "class_no", "class_title", "outcome", "asked", "meaning", "answered_at"], order_by="answered_at", limit=0, ignore_permissions=True)
    classes, words = {}, {}
    for r in rows:
        c = classes.setdefault((r.batch, r.run), {"no": 0, "title": "", "day": r.answered_at, "right": 0, "of": 0})
        if r.class_title: c["no"], c["title"] = r.class_no, r.class_title
        if r.outcome in ("Right", "Wrong"):
            c["of"] += 1; c["right"] += r.outcome == "Right"
            if r.asked: w = words.setdefault(r.asked, {"yo": r.asked, "en": r.meaning, "said": []}); w["said"].append(r.outcome == "Right"); w["en"] = w["en"] or r.meaning
    came = [c for c in classes.values() if c["no"]]
    held = {(r.batch, r.run) for b in {k[0] for k in classes} for r in frappe.get_all("Class Answer", {"batch": b, "class_no": [">", 0]}, ["batch", "run"], group_by="batch, run", ignore_permissions=True)}
    # known: right the last two times, or right the only time. To practise: wrong the last time
    knows = [w for w in words.values() if w["said"][-1] and all(w["said"][-2:])]
    again = [w for w in words.values() if not w["said"][-1]]
    return {"classes": came, "held": max(len(held), len(came)), "knows": knows[::-1], "again": again[::-1]}


def games(student):
    """the address of this week's games for a student, or None: the week of the latest class that any of their classes has had (two classes make a week).
    class_games_url in site_config.json is where the games are; without it nothing is shown"""
    url = frappe.conf.class_games_url
    mine = frappe.get_all("LMS Batch Enrollment", {"member": student}, pluck="batch", ignore_permissions=True) if url else []
    if not mine: return None
    last = next(iter(frappe.get_all("Class Answer", {"batch": ["in", mine]}, pluck="class_no", order_by="class_no desc", limit=1, ignore_permissions=True)), 0)
    return f"{url}?w={(last + 1) // 2}" if last else url
