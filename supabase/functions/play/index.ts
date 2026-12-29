import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import {
  act,
  current,
  duration,
  generate,
  start,
  visible,
  type Run,
  type Word,
  type Puzzle,
} from "../_shared/engine.ts";
const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
};
function reply(data: unknown, status = 200) {
  return Response.json(data, { headers, status });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  try {
    const token = req.headers
      .get("Authorization")
      ?.match(/^Bearer (.+)$/i)?.[1];
    if (!token) return reply({}, 401);
    const {
      data: { user },
    } = await db.auth.getUser(token);
    if (!user || user.is_anonymous) return reply({}, 401);
    const player = user.id;
    const { mode, kind, id, version, input } = await req.json();
    if (kind === "delete") {
      const { error } = await db.auth.admin.deleteUser(player);
      if (error) throw error;
      return reply({ deleted: true });
    }
    const day = new Date().toISOString().slice(0, 10);
    const sessions = () =>
      db.from("game_sessions").select("id,state").eq("player", player);
    async function existing() {
      const q = sessions();
      return (
        await (
          mode === "Daily"
            ? q.eq("day", day)
            : q.is("day", null).is("finished", null)
        )
          .maybeSingle()
          .throwOnError()
      ).data;
    }
    let row = id
      ? (await sessions().eq("id", id).single().throwOnError()).data
      : await existing();
    if (!row) {
      if (id || kind !== "start" || !["Classic", "Daily"].includes(mode))
        return reply({}, 400);
      const pool: Word[] = [];
      for (let offset = 0; ; offset += 500) {
        const { data } = await db
          .from("words")
          .select("data")
          .order("id")
          .range(offset, offset + 499)
          .throwOnError();
        pool.push(...data.map((w) => w.data));
        if (data.length < 500) break;
      }
      let deck: Puzzle[] = generate(pool, mode);
      if (deck.length < 15) throw Error("seed missing");
      if (mode === "Daily") {
        await db
          .from("daily_challenges")
          .upsert({ day, deck }, { ignoreDuplicates: true })
          .throwOnError();
        deck = (
          await db
            .from("daily_challenges")
            .select("deck")
            .eq("day", day)
            .single()
            .throwOnError()
        ).data.deck;
      }
      const created = await db
        .from("game_sessions")
        .insert({
          player,
          day: mode === "Daily" ? day : null,
          state: start(deck, mode, Date.now()),
        })
        .select("id,state")
        .single();
      row = created.data ?? (await existing());
      if (!row) throw Error("start failed");
    }
    const g: Run = row.state;
    const now = Date.now();
    let next = g;
    while (!next.done && now >= next.began + duration(current(next))) {
      next = act(
        next,
        next.version,
        "timeout",
        "",
        next.began + duration(current(next)),
      );
    }
    if (
      next === g &&
      id &&
      ["submit", "hint", "skip"].includes(kind) &&
      typeof input === "string" &&
      input.length <= 18
    ) {
      next = act(g, version, kind, input, now);
    }
    if (next !== g) {
      const { data } = await db
        .from("game_sessions")
        .update({ state: next })
        .eq("id", row.id)
        .eq("player", player)
        .eq("version", g.version)
        .is("finished", null)
        .select("state")
        .maybeSingle()
        .throwOnError();
      if (!data)
        next = (await sessions().eq("id", row.id).single().throwOnError()).data
          .state;
    }
    return reply({ id: row.id, game: visible(next), server: Date.now() });
  } catch {
    return reply({ error: "Unable to process request" }, 400);
  }
});
