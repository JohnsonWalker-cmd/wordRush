import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create role service_role;
 create schema auth;create table auth.users(id uuid primary key default gen_random_uuid(),raw_app_meta_data jsonb, raw_user_meta_data jsonb);
 create function auth.uid() returns uuid language sql as $$select null::uuid$$;`);
for (const file of fs.readdirSync("supabase/migrations").sort())
  await db.exec(fs.readFileSync("supabase/migrations/" + file, "utf8"));
await db.exec(fs.readFileSync("supabase/seed.sql", "utf8"));
assert.equal((await db.query("select count(*) from words")).rows[0].count, 24);
await db.exec(
  `insert into auth.users(raw_user_meta_data) values ('{"username":"Ada","country":"GB"}'),('{"username":"Sam","country":"NG"}');`,
);
await assert.rejects(
  db.exec(
    `insert into auth.users(raw_user_meta_data) values ('{"username":"ada","country":"US"}')`,
  ),
);
await db.exec("set role authenticated");
for (const q of [
  "select * from words",
  "select * from game_sessions",
  "update profiles set xp=999",
  "update game_sessions set state=null",
])
  await assert.rejects(db.exec(q));
await db.exec("reset role");
await db.exec(`insert into daily_challenges values(current_date,'[]')`);
const daily =
  "insert into game_sessions(player,day,state) select id,current_date,'{}' from profiles";
await db.exec(daily);
await assert.rejects(db.exec(daily));
async function finish(score) {
  await db.exec(
    `update game_sessions set state='{"done":true,"score":${score},"version":1,"answers":[{"p":{"level":"Easy"},"result":"Correct","elapsed":1300}]}' where finished is null`,
  );
}
await finish(15);
await assert.rejects(db.exec("update game_sessions set state='{}'"));
assert.equal((await db.query("select xp from profiles")).rows[0].xp, 55);
for (const n of [50, 20]) {
  await db.exec(
    "insert into game_sessions(player,state) select id,'{}' from profiles",
  );
  await finish(n);
}
for (const p of (await db.query("select * from profiles")).rows) {
  assert.equal(p.xp, 90);
  assert.equal(p.best, 50);
  assert.equal(p.streak, 1);
}
console.log("Database checks passed");
async function ranks(period, country = "", needle = "") {
  return (
    await db.query("select * from standings($1,$2,$3)", [
      period,
      country,
      needle,
    ])
  ).rows;
}
for (const period of ["Classic", "Weekly", "Daily"]) {
  const board = await ranks(period);
  assert.equal(board.length, 2);
  assert.equal(board[0].points, period === "Daily" ? 15 : 50);
  assert.equal((await ranks(period, "NG"))[0].username, "Sam");
  assert.equal((await ranks(period, "", "ada")).length, 1);
}
await db.exec(
  "insert into game_sessions(player,state) select id,'{}' from profiles where country_code='NG'",
);
await db.exec(
  `update game_sessions set state='{"done":true,"score":50,"answers":[{"p":{"level":"Easy"},"result":"Correct","elapsed":950}]}' where finished is null`,
);
assert.equal((await ranks("Classic"))[0].username, "Sam");
assert.equal((await ranks("Classic", "", "Ada"))[0].position, 2);
console.log("Ranking checks passed");
await db.exec(
  "create or replace function auth.uid() returns uuid language sql as $$select id from public.profiles where country_code='NG'$$",
);
assert.equal(
  (await db.query("select player_stats() stats")).rows[0].stats.games,
  4,
);
await db.exec("select edit_profile('Samuel','GB')");
assert.equal((await ranks("Classic"))[0].username, "Samuel");
await db.exec(
  `create or replace function auth.uid() returns uuid language sql as $$select id from public.profiles where username='Samuel'$$`,
);
await assert.rejects(db.exec("select edit_profile('Samuel','US')"));
await db.exec(`insert into auth.users(raw_user_meta_data) select jsonb_build_object('username','Player'||i,'country','NZ') from generate_series(1,105) i;
insert into game_sessions(player,state) select id,'{}' from profiles where country_code='NZ'`);
await finish(75);
const outside = await ranks("Classic");
assert.equal(outside.length, 101);
assert.equal(outside.find((row) => row.mine).position, 106);
console.log("Profile and personal rank checks passed");
await db.close();
