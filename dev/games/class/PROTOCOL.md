# How a class talks

One teacher's page, up to six children's pages, and a relay between them. The teacher's page holds the one true room. A child's tap is a wish: it goes to the teacher's page, which decides, does it, and tells everyone. All messages are JSON over one WebSocket each, at `<relay>/c/CODE` (CODE: eight letters or digits, made by the teacher's page).

## Between a page and the relay (these carry `r`)

| From a page | Meaning |
|---|---|
| `{r:'teach', key, fresh}` | I am the teacher. `key` is a secret the teacher's page made; `fresh` opens a class, without it only one that exists is entered again |
| `{r:'join', id}` | I am a child's page. `id` is a random number, the same when the page is loaded again in the same tab |
| `{r:'ping', c}` | the time here, about every ten seconds |
| `{r:'out', to}`, `{r:'end'}` | teacher only: this one leaves; the class is over |

| From the relay | Meaning |
|---|---|
| `{r:'in', kids}` or `{r:'in', teacher}` | you are in; who else is |
| `{r:'pong', c, s}` | your time back, and the relay's |
| `{r:'teacher', here}` | to the children: the teacher has come or gone |
| `{r:'left', from}` | to the teacher: a child's page has gone |
| `{r:'full'}`, `{r:'over'}`, `{r:'out'}`, `{r:'taken'}` | the last thing said before the line closes: six are here; no such class any more; you were taken out (or, to a teacher, the class was opened in another window); the code belongs to somebody else |

Every message without `r` is passed on unread: a child's to the teacher (with `from`), the teacher's to every child, or to one (`to`). A child may send 512 bytes at a time, 15 messages a second. A page silent for 75 seconds counts as gone. A class whose teacher has been gone ten minutes ends.

## Between the teacher's page and the children's (these carry `k`)

| | | |
|---|---|---|
| child | `{k:'here', animal, rtt, sound, device}` | here I am; the animal I tapped, or null; how slow my line is; whether my browser allows sound; this device's number for this class |
| child | `{k:'line', rtt, sound, drops}` | every ten seconds: how slow my line is, whether sound is on, how often the line was lost since the page was loaded. Only for the leader's list; nothing is sent back |
| child | `{k:'tap', thing}` | I touched this |
| child | `{k:'drop', thing, put:{zone, at}}` | I carried this there and let go. `zone`: table, bed, floor or, for the shoes, a person, the tap or the tub; `at`: metres in the room. From the child who has the turn, or from any child with Everybody. The teacher's page checks that the thing can be carried and that there is such a place; a child's page that gets no answer in four seconds puts the thing back |
| teacher | `{k:'room', n, mode, who, spot, names, yaw, taken, S}` | everything as it is now. `mode` watch, turn or all; `S` is The Playroom's own state. To one child it also has `you` (your animal, or null: choose), `yours` (the animal you were before your page was loaded again, the only one it then offers) and `fresh` (put your room into this state). `taken` also holds the animals of children who are away, as long as there are others to pick |
| teacher | `{k:'do', n, thing, by, S, put}` | this thing was touched or, with `put`, carried there (never `to`: the relay sends a message with `to` to that one child), by this animal or by the teacher (null). `S` is the room just before: each device does the same thing to the same room. With `just`, it only lights up |
| teacher | `{k:'say', n, line or word, at, on, S}` | play this recording when the class's clock shows `at`, or with `on` false only write it. `S` is the room afterwards: a device that has ended up elsewhere puts itself right |
| teacher | `{k:'look', yaw}` | the room is turned this far; at most eleven a second |

Undo and "Put it back" are a `room` with a new `n` and the state to go to.

`n` counts what has happened. A child's page whose `n` is not the teacher's takes the state it is given.

## Starting together

Each page asks the relay the time (`ping`), keeps the answer that came back quickest of the last nine, and so knows how far its own clock is from the relay's. The teacher's page names a moment a little ahead: half the slowest line's round trip and the teacher's own, plus 180 ms, between 300 ms and a second. Each device sets its recording to begin then, less the time its loudspeaker needs. One that hears too late joins in at the right place in the recording.

## What is kept

- **Relay:** the teacher's key and when the teacher left, until the class ends.
- **Teacher's page, in memory only:** which device had which animal, and which were taken out.
- **Teacher's page:** in the browser's storage, the code, the key, the state of the room and whether Everybody was on, so that it can come back. The names typed under the animals are only in the page's memory; they are never sent, and are gone when the page is closed or loaded again.
- **Child's page:** two random numbers: the `id` in that tab's own storage, so that a page loaded again is the same child, and the `device` in the browser's, with the class's code. The next class makes a new one. Not the animal, and no name: the child's page is never told one.
