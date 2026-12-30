// Children who have the same name, and a child who drops out and comes back.
/** two children called Tólú are Tólú and Tólú 2, the same on every device. own: the name as it was typed */
export function apart(users) { const n = {}, called = new Map([...users].sort((a, b) => (a.id < b.id ? -1 : 1)).map((u) => [u.id, (n[u.name] = (n[u.name] ?? 0) + 1) > 1 ? `${u.name} ${n[u.name]}` : u.name])); return users.map((u) => ({ ...u, name: called.get(u.id), own: u.name })); }
/** A child who joins again is somebody new to BigBlueButton. If a child of that name has gone, everything that was theirs (the turn, how many turns, what they did on a slide) goes to the one who is here.
 *  Returns the state with that change, or the same state. answers: a Map of the children's answers, changed in place */
export function back(S, users, answers) {
  for (const [old, name] of Object.entries(S.n ?? {})) { if (users.some((u) => u.id === old)) continue; const now = users.find((u) => u.name === name) ?? users.find((u) => [name, name.replace(/ \d+$/, '')].includes(u.own)); if (!now) continue;
    const { [old]: turns = 0, ...t } = S.t ?? {}, { [old]: _, ...n } = S.n; if (turns) t[now.id] = Math.max(turns, t[now.id] ?? 0);
    S = { ...S, t, n, s: JSON.parse(JSON.stringify(S.s).replaceAll(JSON.stringify(old), JSON.stringify(now.id))) }; if (answers?.has(old)) { if (!answers.has(now.id)) answers.set(now.id, answers.get(old)); answers.delete(old); } }
  return S; }
