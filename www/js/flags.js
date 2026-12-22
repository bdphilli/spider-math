// Questions the player marked "I don't know", saved to go over later with a grown-up.
export const FLAG_MAX = 100;
export const FLAG_CHARS = 1000000; // pictures can be big, and the browser's storage must keep room for progress

// Saves what is needed to show the question again. The same question marked twice is kept once, with a count.
// Multiple-choice questions can share a prompt ("Which is bigger?"), so the answer and steps are compared too.
const keyOf = (f) => JSON.stringify([f.prompt, f.visual, f.answer, f.steps]);

export function flagQuestion(state, q, answerHtml) {
  const flag = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    at: Date.now(), times: 1, topic: q.topic, tier: q.tier,
    prompt: q.prompt, visual: q.visual || '', choices: q.type === 'mc' ? q.choices.map((c) => c.html) : null,
    answer: answerHtml, steps: q.steps,
  };
  const key = keyOf(flag);
  const old = state.flagged.find((f) => keyOf(f) === key);
  if (old) flag.times = old.times + 1;
  const list = [...state.flagged.filter((f) => f !== old), flag].slice(-FLAG_MAX);
  while (list.length > 1 && JSON.stringify(list).length > FLAG_CHARS) list.shift();
  state.flagged = list;
  return flag;
}

export function unflag(state, id) {
  state.flagged = state.flagged.filter((f) => f.id !== id);
}
