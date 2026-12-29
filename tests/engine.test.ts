import {
  act,
  current,
  duration,
  generate,
  start,
  visible,
} from "../supabase/functions/_shared/engine";
import words from "../src/game/words.json";
const classic = () => start(generate(words, "Classic"), "Classic", 0);
test("unique deck, assigned tiers, legal masks and hidden answers", () => {
  const g = classic();
  expect(new Set(g.deck.map((p) => p.word)).size).toBe(25);
  g.deck.forEach((p, i) => {
    expect(p.level).toBe(i < 5 ? "Easy" : i < 10 ? "Medium" : "Difficult");
    const count = p.mask.split("_").length - 1;
    expect(count).toBeGreaterThanOrEqual(p.min);
    expect(count).toBeLessThanOrEqual(p.max);
    expect(count).toBeLessThan(p.word.length);
  });
  expect(visible(g).puzzle).not.toHaveProperty("word");
  expect(visible(g)).not.toHaveProperty("deck");
});
test("all milestones, whole seconds and repeated letters", () => {
  let g = classic();
  for (let n = 1; n <= 25; n++) {
    const p = current(g),
      prev = g.score;
    g = act(g, g.version, "submit", p.word, g.began + 1010);
    expect(g.score - prev).toBe(
      (n <= 5 ? 28 : n <= 10 ? 38 : 60) +
        ({ 5: 30, 10: 75, 15: 125, 20: 200 }[n] || 0),
    );
  }
  expect(g.done).toBe(true);
});
test("timeout wins race, skip and mistake each cost one life", () => {
  let g = classic();
  g = act(g, 0, "submit", current(g).word, duration(current(g)));
  expect(g.lives).toBe(2);
  expect(act(g, 0, "timeout", "", 50000)).toBe(g);
  g = act(g, 1, "skip", "", g.began);
  g = act(g, 2, "submit", current(g).mask.replaceAll("_", "Z"), g.began);
  expect(g.done).toBe(true);
  expect(act(g, 3, "skip", "", g.began)).toBe(g);
});
test("hint locks, clamps and never earns a chain", () => {
  const g = classic();
  g.deck[0] = { ...current(g), word: "BOOK", mask: "B__K" };
  expect(act(g, 0, "submit", "LOOK", 0)).toBe(g);
  const h = act(g, 0, "hint", "", 0);
  expect(current(h).mask).toBe("BO_K");
  expect(h.score).toBe(0);
  const j = act({ ...h, score: 10 }, 1, "hint", "", 0);
  expect([j.chain, j.hints, j.lives, j.score]).toEqual([0, 1, 3, 5]);
});
test("daily has no hints and allows fifteen misses", () => {
  let g = start(generate(words, "Daily"), "Daily", 0);
  expect(act(g, 0, "hint", "", 0)).toBe(g);
  for (let i = 0; i < 15; i++) g = act(g, i, "skip", "", g.began);
  expect(g.done).toBe(true);
  expect(g.answers).toHaveLength(15);
});
test("untimed practice has unlimited hints and no lost lives", () => {
  let g = start(
    generate(words, "Practice", "Medium", "Food"),
    "Practice",
    0,
    false,
  );
  expect(g.deck).toHaveLength(5);
  expect(act(g, 0, "timeout", "", 999999)).toBe(g);
  for (let i = 0; i < 7; i++) g = act(g, i, "hint", "", g.began);
  expect(g.hints).toBe(3);
  expect(g.lives).toBe(3);
  expect(g.score).toBe(0);
});
test("an approved alternative must agree with every locked letter", () => {
  const g = classic();
  g.deck[0] = {
    ...current(g),
    word: "GREY",
    mask: "GR_Y",
    alternatives: ["GRAY"],
  };
  expect(act(g, 0, "submit", "GRAY", 400).chain).toBe(1);
  expect(act(g, 0, "submit", "GRAB", 400)).toBe(g);
});
test("retries ignore the same puzzle and mistakes reset a streak", () => {
  const g = classic();
  const h = act(g, 0, "submit", current(g).word, 600);
  expect(act(h, 0, "submit", current(g).word, 4000)).toBe(h);
  expect(act(h, 1, "skip", "", h.began).chain).toBe(0);
});
