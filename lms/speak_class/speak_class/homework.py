"""The games of the week (dev/games/weekly/): which week a student is in, the signed way there without the password of the trial pages, and which of the three things were done. Never a score.
site_config.json: class_games_url, class_games_key (the same key is GAMES_KEY in the settings of the games site)."""
import base64, hashlib, hmac, json, re, time
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import frappe
from speak_class import consent

SLOTS = {"ear": "Listening", "play": "Game", "home": "At home"}
LAST, DAYS = 91, 30


def week_of(no):
    """the week whose two classes have both been held: after class 2 week 1, after class 3 still week 1, after the last class week 46"""
    return 46 if no >= LAST else max(0, no // 2)


def reached(batch):
    """the number of the last class that is over, by the plan; without a plan, the class in which the newest answer was given; 0 before the first"""
    from speak_class.live import start
    now, best, planned = datetime.now(ZoneInfo("UTC")), 0, False
    for c in frappe.get_all("LMS Live Class", {"batch_name": batch, "class_no": [">", 0]}, ["class_no", "date", "time", "duration", "timezone"], limit=0, ignore_permissions=True):
        planned = True
        if start(c) + timedelta(minutes=c.duration or 30) <= now: best = max(best, c.class_no)
    if planned: return best
    return next(iter(frappe.get_all("Class Answer", {"batch": batch, "class_no": [">", 0]}, pluck="class_no", order_by="answered_at desc", limit=1, ignore_permissions=True)), 0)


def signed(d):
    return hmac.new(frappe.conf.class_games_key.encode(), d.encode(), hashlib.sha256).hexdigest()


def key(**what):
    """a pass for the games site; None as long as the two sites share no key"""
    if not frappe.conf.class_games_key: return None
    d = base64.urlsafe_b64encode(json.dumps({**what, "until": int(time.time()) + DAYS * 86400}).encode()).decode().rstrip("=")
    return f"{d}.{signed(d)}"


def games(student):
    """{url, week, stars} of this week for a student, or None"""
    from speak_class.handoff import my_classes, number
    url = frappe.conf.class_games_url
    mine = [b.name for b, teacher in my_classes(student) if not teacher] if url else []
    if not mine: return None
    week, batch = max((week_of(reached(b)), b) for b in mine)
    p = key(id=number(student), b=batch, to=frappe.utils.get_url())
    return frappe._dict(url=f"{url}?w={week}" + (f"&p={p}" if p else ""), week=week, stars=stars(batch, [student]).get((student, week), []))


def plan_url(no=None):
    """for a teacher: the lesson plan of a class, or of the whole course"""
    url, p = frappe.conf.class_games_url, key(t=1)
    if not url: return None
    q = "&".join(filter(None, [f"n={no}" if no else "", f"p={p}" if p else ""]))
    return url.replace("/weekly/", "/teachers/course/" + ("class/" if no else "")) + (f"?{q}" if q else "")


def stars(batch, students=None):
    """{(student, week): [what was done]}"""
    out = {}
    for h in frappe.get_all("Class Homework", {"batch": batch, **({"student": ["in", students]} if students else {})}, ["student", "week", "slot"], limit=0, ignore_permissions=True): out.setdefault((h.student, h.week), []).append(h.slot)
    return out


@frappe.whitelist(allow_guest=True, methods=["POST"])
def done(p, week, slots):
    """the page of weekly games says what has a star there, each time it is opened: saying it twice does no harm"""
    from speak_class.handoff import number
    d, _, s = str(p).partition(".")
    if not frappe.conf.class_games_key or not hmac.compare_digest(signed(d).encode(), s.encode()): raise frappe.PermissionError
    w, week = json.loads(base64.urlsafe_b64decode(d + "=" * (-len(d) % 4))), frappe.utils.cint(week)
    if w.get("until", 0) < time.time() or not w.get("id") or not 0 <= week <= 46: raise frappe.PermissionError
    student = next((u for u in frappe.get_all("LMS Batch Enrollment", {"batch": w["b"]}, pluck="member", ignore_permissions=True) if number(u) == w["id"]), None)
    if not student or not consent.allowed(student): return
    for slot in set(re.split(r"\W+", str(slots))) & set(SLOTS):
        k = hashlib.sha256(f"{student}/{w['b']}/{week}/{slot}".encode()).hexdigest()[:40]
        if not frappe.db.exists("Class Homework", {"homework_key": k}):
            frappe.get_doc({"doctype": "Class Homework", "student": student, "batch": w["b"], "week": week, "slot": slot, "done_at": frappe.utils.now_datetime(), "homework_key": k}).insert(ignore_permissions=True, ignore_if_duplicate=True)


def ready_url(user):
    """the page where a family tries out camera, microphone and sound before the first class"""
    from speak_class.handoff import number
    p, url = key(id=number(user)), frappe.conf.class_games_url
    return url and p and url.replace("/weekly/", "/slides/ready") + "?p=" + p
