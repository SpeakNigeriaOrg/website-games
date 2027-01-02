# Interactive slides inside BigBlueButton

BigBlueButton carries the call: faces, voices, joining. The lesson in `dev/games/slides/` stands where its slides normally are.

| | |
|---|---|
| `dev/games/slides/course/` | One file for each class: a list of its slides. `index.js` has the titles and how many are ready |
| `dev/games/slides/classes/` | The first set of 91 classes, in the order of the old slides. `deck.html?course=old` still opens it |
| `dev/games/slides/deck.js`, `kinds/` | The kinds of slide. The teacher’s page holds the one true state; a student’s touch is a wish |
| `bbb/plugin/` | The plugin: puts the slides in the main area and carries their messages over the meeting's data channels |
| `bbb/build.mjs` | `cd bbb/plugin && npm install`, then `node bbb/build.mjs <folder>`: one folder with everything a server needs |
| `bbb/server/setup.sh` | A fresh Ubuntu 24.04 (8 cores, 16 GB) into the whole class server, recording off: copy this folder and `bbb-install.sh` (v4.0.x-release) there and run it with the server’s name and the two secret words. With the same words the links stay the same |
| `bbb/server/update.sh`, `class-update.service` | On the server as `/opt/class-update.sh`: builds the newest slides and plugin from this repository each time the server starts, or with `systemctl start class-update`. Runs as the user `classes`, who owns `/var/www/class-slides` and nothing else |
| `bbb/server/tune.sh`, `class-tune.service`, `slides.nginx` | On the server as `/opt/class-tune.sh` and `/opt/class-slides.nginx`, each time the server starts: small, long-kept files, HTTP/2, a certificate that renews itself, system updates only in the late evening. BigBlueButton 4.0.8 sends older iPhones (Safari 14 and 15) 33 MB uncompressed; with this it is 4.7 MB, once, and 1.7 MB for everybody else. `smallfonts.py` (as `/opt/class-smallfonts.py`) makes its fonts small; `first.py` (as `/opt/class-first.py`) changes its first page: fewer letters, the class slides fetched meanwhile, a welcome on the empty screen, and a new start by itself when joining gets stuck |
| `bbb/server/trial.py` | Lasting links: one for teachers, who choose a class or name a new one, and one for the students of each class. Several classes can run at once. The words in the links are given at setup and are not kept here |

On the server the built folder is `/var/www/class-slides`, served at `/class-slides/` (an nginx file in `/usr/share/bigbluebutton/nginx/`). Open ports: TCP 22, 80, 443, 3478; UDP 443, 3478, 16384-32768.

- BigBlueButton 4.0.8 has plugin kit **1.0.0-beta.4**, whatever its documentation says. A plugin that asks for another is left out without a word on the screen; the browser's console says why.
- A class keeps the plugin it was started with. After a change, end the class (or wait ten minutes after the last person has left).
- Every moderator is a teacher. One leads the slides; the others see the same strip, with the answers, and can take the lead. If the one who leads drops out, another teacher leads from the same place (`dev/games/slides/lead.js`). A student who is made presenter does not get the teacher's strip.
- The right answers are in the class files, which every device loads: enough for a class, not for an examination.
- If the server loses a class (it starts again, or its machine does), every page waits for it and goes in again by the link it came by; the teacher’s list of classes then offers to go on at the same slide (`first.py`, `keepPlace` in `deck.js`).
- Joining takes no press: the camera is on, the microphone connected but off (`IN` in `trial.py`); a student’s slide has a button to speak when it is their turn.
- The server mixes all voices into one stream, so that a weak phone gets one voice’s worth of data however many speak, and pictures give way before voices and slides do (`media.py`, `audioBridge` in `trial.py`).

## Answers for the learning site

In a class entered from the LMS the leading teacher's page posts the students' answers to `/trial/results` with its own signed pass. `trial.py` puts them in `/var/lib/class-results` and hands them on to the LMS (`LMSURL` beside `LMSKEY` in `trial.service.d/lms.conf`); while the LMS is away they wait there, and what it refuses stays as `*.refused`. Students are numbers there, never names. See `lms/README.md`.

Groups that are recorded: the pass of the teacher says so (`rec`), the film is made a few minutes after the class, and `/trial/watch` shows it to whoever the learning site sends. `film.py` is `/opt/classfilm.py` on the server.

## When it runs

Saturday and Sunday, 8:00 to 20:00 Central (Saturday from 7:30, for system updates and the clean-up: `tune.sh`). The Logic App `start-class-server` starts the machine; Azure's own daily stop turns it off at 20:00, whatever is going on. A film that was being made then, or a class that was still on, is finished the next time the machine is on (`film.py`, `mend`; BigBlueButton itself would forget it). A class outside these hours needs the schedule changed first.

**During development anybody working on it may start it at any other time** (the owner, 2 January 2027): `az vm start -g bbb-trial -n bbb`. Stop it when done: `az vm deallocate -g bbb-trial -n bbb`. Started after 20:00, it would otherwise run until 20:00 the next day. Look first whether somebody is in a class.

Recordings can be watched at any hour; they do not need this machine.
