import fs from "node:fs";
import assert from "node:assert/strict";
const list = JSON.parse(
  fs.readFileSync(process.env.WORD_FILE || "src/game/words.json"),
);
if (process.argv[2]) list.push(...JSON.parse(fs.readFileSync(process.argv[2])));
const seen = new Set(),
  ids = new Set();
for (const item of list) {
  item.word = item.word.toUpperCase();
  const {
    word,
    level,
    min,
    max,
    length,
    id,
    definition,
    example,
    category,
    alternatives,
  } = item;
  const i = ["Easy", "Medium", "Difficult"].indexOf(level);
  assert(
    id &&
      !ids.has(id) &&
      !seen.has(word) &&
      /^[A-Z]+$/.test(word) &&
      length === word.length &&
      length >= [3, 6, 9][i] &&
      length <= [6, 10, 18][i] &&
      Number.isInteger(min) &&
      Number.isInteger(max) &&
      min >= [1, 2, 4][i] &&
      max <= [2, 4, 7][i] &&
      min <= max &&
      max < length &&
      definition &&
      example &&
      category &&
      alternatives.every((a) => /^[A-Z]+$/.test(a) && a.length === length),
    word,
  );
  ids.add(id);
  seen.add(word);
}
console.log(seen.size, "validated");
if (process.argv[2])
  fs.writeFileSync(
    process.env.WORD_FILE || "src/game/words.json",
    JSON.stringify(list, null, 2),
  );
