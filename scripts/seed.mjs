process.env.WORD_FILE = "supabase/words.json";
await import("./validate.mjs");
import fs from "node:fs";
const words = fs.readFileSync(process.env.WORD_FILE, "utf8");
const literal = words.replaceAll("'", "''");
fs.writeFileSync(
  "supabase/seed.sql",
  `insert into public.words(id, data)
select item->>'id',item from jsonb_array_elements('${literal}'::jsonb) item
on conflict(id) do update set data=excluded.data;
`,
);
