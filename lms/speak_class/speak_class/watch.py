"""On Saturday and Sunday, when the class server should be up, each hour from 8:20: is everything there that a class needs? If not, it is written into the Error Log and to the moderators."""
import json, urllib.error, urllib.request

import frappe


def there():
    """is the classroom open? Asked when somebody presses Join, so that nobody ends on the browser's own error page"""
    try:
        with urllib.request.urlopen(frappe.conf.class_server_url + "/trial/health", timeout=5): return True
    except urllib.error.HTTPError as e: return e.code not in (502, 504)  # 503: it says itself what is missing; the class may still work
    except Exception: return False


HOURS = ((5, 6), 8, 20, "America/Chicago")  # Saturday and Sunday (bbb/README.md, When it runs)


def outside(start, end):
    """does a class lie outside the hours of the class server?"""
    from zoneinfo import ZoneInfo
    a, b = start.astimezone(ZoneInfo(HOURS[3])), end.astimezone(ZoneInfo(HOURS[3]))
    return a.weekday() not in HOURS[0] or a.hour < HOURS[1] or b.date() != a.date() or b.hour * 60 + b.minute > HOURS[2] * 60


def look():
    try:
        with urllib.request.urlopen(frappe.conf.class_server_url + "/trial/health", timeout=15) as r: said = json.load(r)
        wrong = None
    except urllib.error.HTTPError as e:
        if e.code == 404: return  # a class server from before this question
        wrong = f"answers {e.code}: {e.read(300).decode(errors='replace')}"
    except Exception as e: wrong = f"does not answer: {type(e).__name__}"
    if not wrong: return said
    if frappe.cache.get_value("class-server-wrong") == wrong: return wrong  # told already
    frappe.cache.set_value("class-server-wrong", wrong, expires_in_sec=6 * 3600)
    frappe.log_error("The class server is not ready", wrong)
    if frappe.db.exists("Email Account", {"default_outgoing": 1, "enable_outgoing": 1}):
        to = [u for u in frappe.get_all("Has Role", {"role": "Moderator", "parenttype": "User"}, pluck="parent") if u not in ("Administrator", "Guest")]
        if to: frappe.sendmail(recipients=to, subject="The class server is not ready", message=f"<p>The class server {frappe.utils.escape_html(wrong)}</p>", now=True)
    return wrong
