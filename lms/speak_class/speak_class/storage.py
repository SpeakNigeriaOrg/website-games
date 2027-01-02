"""The private storage of the recordings (Azure). This machine shows who it is by its own identity, so no key is kept anywhere. site_config.json: class_film_store, the address of the container."""
import base64, hashlib, hmac
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode, urlsplit
from xml.etree import ElementTree

import frappe, requests

VERSION = "2021-12-02"


def head():
    t = frappe.cache.get_value("film-store-token")
    if not t:
        r = requests.get("http://169.254.169.254/metadata/identity/oauth2/token", {"api-version": "2018-02-01", "resource": "https://storage.azure.com/"}, headers={"Metadata": "true"}, timeout=10)
        r.raise_for_status(); t = r.json()["access_token"]
        frappe.cache.set_value("film-store-token", t, expires_in_sec=min(3000, max(60, int(r.json()["expires_in"]) - 300)))
    return {"Authorization": "Bearer " + t, "x-ms-version": VERSION}


def iso(t): return t.strftime("%Y-%m-%dT%H:%M:%SZ")


def address(name, hours):
    """an address that opens this one file for reading, for so many hours"""
    store = urlsplit(frappe.conf.class_film_store.rstrip("/")); account, now = store.netloc.split(".")[0], datetime.now(timezone.utc)
    start, end = iso(now - timedelta(minutes=10)), iso(now + timedelta(hours=hours))
    r = requests.post(f"https://{store.netloc}/?restype=service&comp=userdelegationkey", f"<?xml version='1.0' encoding='utf-8'?><KeyInfo><Start>{start}</Start><Expiry>{end}</Expiry></KeyInfo>", headers=head(), timeout=15)
    r.raise_for_status(); k = {e.tag: e.text for e in ElementTree.fromstring(r.content)}
    of = [k["SignedOid"], k["SignedTid"], k["SignedStart"], k["SignedExpiry"], k["SignedService"], k["SignedVersion"]]
    text = "\n".join(["r", start, end, f"/blob/{account}{store.path}/{name}", *of, "", "", "", "", "https", VERSION, "b", "", "", "", "", "", "", ""])
    sig = base64.b64encode(hmac.new(base64.b64decode(k["Value"]), text.encode(), hashlib.sha256).digest()).decode()
    return f"{store.geturl()}/{name}?" + urlencode({"sp": "r", "st": start, "se": end, **dict(zip(("skoid", "sktid", "skt", "ske", "sks", "skv"), of)), "spr": "https", "sv": VERSION, "sr": "b", "sig": sig})


def delete(name):
    r = requests.delete(f"{frappe.conf.class_film_store.rstrip('/')}/{name}", headers=head(), timeout=30)
    if r.status_code != 404: r.raise_for_status()
