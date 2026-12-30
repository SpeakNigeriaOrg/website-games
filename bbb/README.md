# Interactive slides inside BigBlueButton

BigBlueButton carries the call: faces, voices, joining. The lesson in `dev/games/slides/` stands where its slides normally are.

| | |
|---|---|
| `dev/games/slides/course/` | One file for each class: a list of its slides. `index.js` has the titles and how many are ready |
| `dev/games/slides/classes/` | The first set of 91 classes, in the order of the old slides. `deck.html?course=old` still opens it |
| `dev/games/slides/deck.js`, `kinds/` | The kinds of slide. The teacher’s page holds the one true state; a student’s touch is a wish |
| `bbb/plugin/` | The plugin: puts the slides in the main area and carries their messages over the meeting's data channels |
| `bbb/build.mjs` | `cd bbb/plugin && npm install`, then `node bbb/build.mjs <folder>`: one folder with everything a server needs |
| `bbb/server/setup.sh` | A fresh Ubuntu 24.04 (8 cores, 16 GB) into a server with recording off. Needs `bbb-install.sh` (v4.0.x-release) and `trial.py` beside it in `/root/bbb` |
| `bbb/server/update.sh` | Run on the server: fetches the newest slides from this repository |
| `bbb/server/trial.py` | Two lasting links, teacher and student, to one class that has the plugin. The words in the links are given at setup and are not kept here |

On the server the built folder is `/var/www/class-slides`, served at `/class-slides/` (an nginx file in `/usr/share/bigbluebutton/nginx/`). Open ports: TCP 22, 80, 443, 3478; UDP 443, 3478, 16384-32768.

- BigBlueButton 4.0.8 has plugin kit **1.0.0-beta.4**, whatever its documentation says. A plugin that asks for another is left out without a word on the screen; the browser's console says why.
- A class keeps the plugin it was started with. After a change, end the class (or wait ten minutes after the last person has left).
- The presenter leads the slides. If somebody else is made presenter, they lead from the same place.
- The right answers are in the class files, which every device loads: enough for a class, not for an examination.
