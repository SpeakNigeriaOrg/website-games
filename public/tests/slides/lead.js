// Who leads the slides when there is more than one teacher in a class. Used by link.js and by the BigBlueButton plugin, so that every device comes to the same answer by itself.
// A state goes out with lead (the teacher who sent it) and n (how many times the lead has changed hands).
/** the teacher who leads: whoever took the lead last, for as long as they are here; if not, the presenter; if not, the first teacher by id */
export const leader = (state, teachers) => teachers.find((t) => t.id === state?.lead)?.id ?? teachers.find((t) => t.presenter)?.id ?? teachers.map((t) => t.id).sort()[0] ?? null;
/** of two states, the one that counts: a message that was still on its way when somebody else took the lead does not take it back */
export const newer = (had, came) => !had || (came?.n ?? 0) >= (had.n ?? 0) ? came : had;
