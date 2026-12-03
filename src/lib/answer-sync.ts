import type { Answer } from "./progress";

function answerKey(answer: Answer): string | null {
  const time = Date.parse(answer.at);
  if (!Number.isFinite(time) || !answer.sessionId) return null;
  return JSON.stringify([
    answer.questionId.slice(0, 80),
    answer.sessionId.slice(0, 60),
    time,
    answer.mode,
    answer.selected,
    answer.correct,
  ]);
}

/** Match the server's records when the write succeeded but its response was lost. */
export function unconfirmedAnswers(pending: Answer[], confirmed: Answer[]): Answer[] {
  const counts = new Map<string, number>();
  for (const answer of confirmed) {
    const key = answerKey(answer);
    if (key !== null) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return pending.filter((answer) => {
    const key = answerKey(answer);
    if (key === null) return true;
    const count = counts.get(key) ?? 0;
    if (!count) return true;
    counts.set(key, count - 1);
    return false;
  });
}
