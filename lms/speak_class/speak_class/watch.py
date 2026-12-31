"""Twenty minutes after the class server should be up, and each hour of the day after that: is everything there that a class needs? If not, it is written into the Error Log and to the moderators."""
import json, urllib.error, urllib.request

import frappe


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
