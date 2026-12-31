# The learning site (Frappe LMS) and how it leads into a live class

Its own small server (2 cores, 8 GB, Ubuntu 24.04, only ports 80 and 443 open), because it is needed at all hours and BigBlueButton wants a machine to itself.

- `speak_class/`: a small Frappe app. `/live_class` shows the signed-in person the classes (batches) that are theirs, with one button each: **Join** for students, **Teach** for a batch's instructors and the moderators.
- The button leads to the class server with a pass signed for four hours: name, class, teacher or student. `bbb/server/trial.py` (`registered`) accepts it if both servers have the same key: `class_server_key` in the site's config here, `LMSKEY` in the environment of `trial.service` there.
- `Dockerfile` puts the app into the image. The images published as `ghcr.io/frappe/lms:v16.*` had no LMS inside when this was set up (December 2026), so the image is built from `frappe_docker/images/layered` with `payments` (version-16) and `lms` (v16.9.0), then this Dockerfile on top. Containers run with frappe_docker's `mariadb`, `redis`, `noproxy` and `backup-cron` files; Caddy in front does https.
