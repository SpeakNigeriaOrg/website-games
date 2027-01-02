"""Five made-up groups for trying the learning site: two returning, two new (Saturday and Sunday, classes 1 to 91) and one on Saturdays only (classes 1 to 46, done on the same day).
Run as Administrator inside the site (bench console). WHAT = 'make' or 'remove'. Everybody made here has an address seed-...@example.com; nothing else is touched.
All of it has to be removed before real families come: the accounts share one password."""
from datetime import date
import base64, io
from PIL import Image, ImageDraw
from speak_class import consent, office
WHAT = globals().get("WHAT", "make")
# no class on both days of these weekends of 2027: Easter, Memorial Day, Independence Day, Labor Day, Thanksgiving, Christmas, New Year
SKIP = "2027-03-27 2027-03-28 2027-05-29 2027-05-30 2027-07-03 2027-07-04 2027-09-04 2027-09-05 2027-11-27 2027-11-28 2027-12-25 2027-12-26 2028-01-01 2028-01-02"
BOTH, TZ = lambda h: {5: h, 6: h}, "America/Chicago"
T = {1: "Teacher One", 2: "Teacher Two", 3: "Teacher Three", 4: "Teacher Four"}
# name, teacher, days, last class, sizes of the families, how many families have signed (None: all), known from before
GROUPS = [("Test: Returning A (Sat + Sun)", 1, BOTH("10:00"), 91, (2, 1, 1, 2, 1, 1, 1, 1), None, True), ("Test: Returning B (Sat + Sun)", 2, BOTH("11:00"), 91, (1, 2, 1, 1, 1, 2, 1, 1), None, True),
    ("Test: New A (Sat + Sun)", 3, BOTH("10:00"), 91, (1, 1, 2, 1, 2, 1, 1, 1), 5, False), ("Test: New B (Sat + Sun)", 1, BOTH("13:00"), 91, (2, 1, 1, 1, 1, 2, 1, 1), 2, False),
    ("Test: Once a week (Sat)", 4, {5: "11:00"}, 46, (1, 2, 1, 1, 2, 1), 5, False)]
FIRST = "Ada Ola Bisi Femi Kemi Tola Dayo Sade Wale Yemi Tunde Lola Kunle Tayo Bola Niyi Seun Dele Bukola Gbenga".split()


def signature():
    i = Image.new("RGBA", (600, 200), (0, 0, 0, 0)); ImageDraw.Draw(i).line([(40 + 20 * x, 100 + (45 if x % 2 else -40)) for x in range(26)], fill=(20, 30, 90, 255), width=6)
    b = io.BytesIO(); i.save(b, "PNG"); return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


def secret(users):
    h = frappe.db.sql("select password, encrypted from __Auth where name='teacher@example.com' and doctype='User' and fieldname='password'")[0]
    for u in users: frappe.db.sql("insert into __Auth (doctype, name, fieldname, password, encrypted) values ('User', %s, 'password', %s, %s) on duplicate key update password=values(password)", (u, *h))


def make():
    if frappe.db.exists("User", "seed-teacher1@example.com"): print("there already"); return
    people, kid = [], 0
    for g, (name, t, days, last, sizes, signed, known) in enumerate(GROUPS, 1):
        b = office.create(name, f"seed-teacher{t}@example.com", "2027-01-09", frappe.as_json(days), TZ, T[t], SKIP); people.append(f"seed-teacher{t}@example.com")
        plan = office.dates(*office.read("2027-01-09", frappe.as_json(days), SKIP), 1, last); office.write(b, plan[office.ONCE:], 30, TZ, f"seed-teacher{t}@example.com")
        frappe.db.set_value("LMS Batch", b, "end_date", frappe.utils.add_days(plan[-1][1], 60))
        for f, n in enumerate(sizes, 1):
            p = f"seed-parent{g}{f}@example.com"; kids = [FIRST[(kid + k) % 20] + f" Test{g}{f}" for k in range(n)]; kid += n
            office.add_family(b, p, f"Parent Test{g}{f}", "\n".join(kids)); people.append(p)
            if signed is None or f <= signed:
                frappe.set_user(p)
                for c in consent.children(p): consent.sign(c, consent.current().version, f"Parent Test{g}{f}", "Mother", signature(), 1)
                frappe.set_user("Administrator")
            if known or signed is None or f <= signed: frappe.db.set_value("User", p, {"last_active": "2026-12-20 10:00:00", "last_login": "2026-12-20 10:00:00"}, update_modified=False)
        if known: frappe.db.set_value("User", f"seed-teacher{t}@example.com", "last_login", "2026-12-20 10:00:00", update_modified=False)
        print(name, "|", b, "|", plan[0][1], "to", plan[-1][1], "|", len(plan), "classes |", sum(sizes), "children")
    office.add_family(frappe.db.get_value("LMS Batch", {"title": GROUPS[2][0]}), "seed-parent11@example.com", "Parent Test11", "Ife Test11")  # one family with children in two groups; the form of the youngest is missing
    secret(set(people)); frappe.db.commit()


def remove():
    grown = frappe.get_all("User", {"name": ["like", "seed-%@example.com"]}, pluck="name"); kids = frappe.get_all("Class Learner", filters=[["guardian", "in", grown]], pluck="student"); both = grown + kids
    groups = frappe.get_all("LMS Batch", {"title": ["in", [g[0] for g in GROUPS]]}, pluck="name")
    if frappe.db.exists("Class Recording", {"batch": ["in", groups]}): print("there are recordings: tick 'Delete this recording' on them, wait a night, then again"); return
    def go(kind, **f):
        for n in frappe.get_all(kind, f, pluck="name", limit=0): frappe.delete_doc(kind, n, force=True, ignore_permissions=True, delete_permanently=True)
    go("LMS Live Class", batch_name=["in", groups])
    for kind, field in (("LMS Batch Enrollment", "member"), ("Class Homework", "student"), ("Class Answer", "student"), ("Class Door", "user")): go(kind, **{field: ["in", both]})
    frappe.db.delete("Class Consent", {"student": ["in", kids]}); go("Class Learner", student=["in", both]); go("LMS Batch", name=["in", groups]); go("User", name=["in", both]); frappe.db.commit(); print("removed", len(both), "people,", len(groups), "groups")


make() if WHAT == "make" else remove()
