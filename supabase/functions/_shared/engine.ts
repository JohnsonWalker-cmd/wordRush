export const levels = ["Easy", "Medium", "Difficult"];
export const rules = {
  seconds: [20, 15, 12],
  base: [10, 25, 50],
  xp: [5, 10, 20],
  penalty: 5,
  bonus: { 5: 30, 10: 75, 15: 125, 20: 200 } as Record<number, number>,
};
export type Word = {
  word: string;
  definition: string;
  category: string;
  example: string;
  min: number;
  max: number;
  level: string;
  active: boolean;
  alternatives: string[];
};
export type Puzzle = Word & { mask: string };
export type Mode = "Classic" | "Daily" | "Practice";
export function generate(
  words: Word[],
  mode: Mode,
  level = "Easy",
  category = "All",
  random = Math.random,
  recent: string[] = [],
) {
  const deck: Puzzle[] = [];
  for (const [i, tier] of levels.entries()) {
    if (mode === "Practice" && tier !== level) continue;
    const pool = words.filter(
      (w) =>
        w.active &&
        w.level === tier &&
        (mode !== "Practice" || category === "All" || w.category === category),
    );
    function shuffle<T>(items: T[]) {
      for (let n = items.length - 1; n > 0; n--) {
        const j = Math.floor(random() * (n + 1));
        [items[n], items[j]] = [items[j], items[n]];
      }
      return items;
    }
    shuffle(pool).sort(
      (a, b) =>
        Number(recent.includes(a.word)) - Number(recent.includes(b.word)),
    );
    const limit =
      mode === "Daily" || (mode === "Classic" && i < 2) ? 5 : pool.length;
    for (const [index, w] of pool.slice(0, limit).entries()) {
      const chars = w.word.split("");
      const max =
        mode === "Classic" && i === 2
          ? Math.min(w.max, w.min + Math.floor(index / 3))
          : w.max;
      const size = w.min + Math.floor(random() * (max - w.min + 1));
      for (const k of shuffle(chars.map((_, k) => k)).slice(0, size))
        chars[k] = "_";
      deck.push({ ...w, mask: chars.join("") });
    }
  }
  return deck;
}
export type Answer = {
  p: Puzzle;
  input: string;
  result: string;
  points: number;
  elapsed: number;
};
export function start(deck: Puzzle[], mode: Mode, now: number, timed = true) {
  return {
    deck,
    mode,
    timed,
    score: 0,
    lives: 3,
    hints: mode === "Daily" ? 0 : 3,
    chain: 0,
    answers: [] as Answer[],
    began: now,
    version: 0,
    done: false,
  };
}
export type Run = ReturnType<typeof start>;
export function current(g: Run) {
  return g.deck[g.answers.length];
}
export function duration(p: Puzzle) {
  return rules.seconds[levels.indexOf(p.level)] * 1000;
}
export function matches(mask: string, input: string) {
  return (
    mask.length === input.length &&
    [...mask].every((c, i) => c === "_" || c === input[i])
  );
}
export function act(
  g: Run,
  version: number,
  kind: "hint" | "submit" | "skip" | "timeout",
  input: string,
  now: number,
) {
  if (g.done || version !== g.version || now < g.began) return g;
  const p = current(g),
    i = levels.indexOf(p.level),
    limit = duration(p);
  const elapsed = now - g.began;
  if (g.timed && elapsed >= limit) kind = "timeout";
  else if (kind === "timeout") return g;
  const next = { ...g, version: version + 1 };
  if (kind === "hint") {
    if (!g.hints) return g;
    const k = p.mask.indexOf("_");
    const mask = p.mask.slice(0, k) + p.word[k] + p.mask.slice(k + 1);
    next.deck = g.deck.map((w, j) =>
      j === g.answers.length ? { ...w, mask } : w,
    );
    if (g.mode !== "Practice") next.hints--;
    next.score = Math.max(0, g.score - rules.penalty);
    if (mask.includes("_")) return next;
    input = mask;
  } else if (
    kind === "submit" &&
    (!/^[A-Z]+$/.test(input) || !matches(p.mask, input))
  )
    return g;
  const correct =
    kind === "submit" && [p.word, ...p.alternatives].includes(input);
  next.chain = correct ? g.chain + 1 : 0;
  const points = correct
    ? rules.base[i] +
      (g.timed ? Math.floor((limit - elapsed) / 1000) : 0) +
      (rules.bonus[next.chain] || 0)
    : 0;
  next.score += points;
  if (!correct && kind !== "hint" && g.mode === "Classic") next.lives--;
  const result = correct
    ? "Correct"
    : kind === "hint"
      ? "Assisted"
      : kind === "timeout"
        ? "Time up"
        : kind === "skip"
          ? "Skipped"
          : "Incorrect";
  next.answers = [
    ...g.answers,
    {
      p,
      input: kind === "submit" || kind === "hint" ? input : "",
      result,
      points,
      elapsed: g.timed ? Math.min(limit, elapsed) : elapsed,
    },
  ];
  next.done = !next.lives || next.answers.length === g.deck.length;
  next.began = now + 1500;
  return next;
}
export function visible(g: Run) {
  const { deck, ...state } = g;
  const p = current(g);
  return {
    ...state,
    total: deck.length,
    puzzle: g.done
      ? null
      : {
          mask: p.mask,
          definition: p.definition,
          category: p.category,
          level: p.level,
          ms: duration(p),
        },
  };
}
export type Game = ReturnType<typeof visible>;
