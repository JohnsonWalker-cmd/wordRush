import { db, mobileQuery } from "../auth";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  act,
  start,
  generate,
  visible,
  type Mode,
  type Game,
  type Run,
  type Puzzle,
} from "../../supabase/functions/_shared/engine";
import words from "./words.json";
export type RecordGame = Game & { date: string; id: string; ranked: boolean };
export const historyStore = create(
  persist(() => ({ runs: [] as RecordGame[], saved: [] as Puzzle[] }), {
    name: "local-v1",
    storage: createJSONStorage(() => AsyncStorage),
  }),
);
export function save(p: Puzzle) {
  const { saved } = historyStore.getState();
  historyStore.setState({
    saved: saved.some((w) => w.word === p.word)
      ? saved.filter((w) => w.word !== p.word)
      : [p, ...saved],
  });
}
export const session = create(() => ({
  game: null as Game | null,
  ranked: false,
  busy: false,
  error: "",
  starting: "",
  id: "",
  offset: 0,
}));
let local: Run;
// Each new game or request takes a turn. Replies from older turns are ignored.
let turn = 0;
export function abandon() {
  turn++;
  session.setState({ busy: false, error: "" });
}
export function begin(
  mode: Mode,
  level = "Easy",
  category = "All",
  timed = true,
) {
  turn++;
  const recent = historyStore.getState().runs[0]?.answers.map((a) => a.p.word);
  local = start(
    generate(words, mode, level, category, Math.random, recent),
    mode,
    Date.now(),
    timed,
  );
  session.setState({
    game: visible(local),
    id: String(Date.now()),
    ranked: false,
    busy: false,
    error: "",
    offset: 0,
  });
}
export function resume(ms: number) {
  local = { ...local, began: local.began + ms };
  session.setState({ game: visible(local) });
}
export function send(game: Game, kind: Parameters<typeof act>[2], input = "") {
  const s = session.getState();
  if (s.busy || s.game !== game || game.done) return;
  if (s.ranked) {
    void remote(game.mode, kind, s.id, game.version, input);
    return;
  }
  local = act(local, game.version, kind, input, Date.now());
  const next = visible(local);
  session.setState({ game: next });
  if (next.done) record(next, s.id, false);
}
export function record(game: Game, id: string, ranked: boolean) {
  historyStore.setState(({ runs }) => ({
    runs: [
      { ...game, id, ranked, date: new Date().toISOString() },
      ...runs.filter((g) => g.id !== id),
    ].slice(0, 100),
  }));
}
export async function remote(
  mode: Mode,
  kind: string,
  id?: string,
  version?: number,
  input = "",
) {
  if (!db || session.getState().busy) return false;
  const mine = ++turn;
  session.setState({
    busy: true,
    error: "",
    starting: kind === "start" ? mode : "",
  });
  try {
    const { data, error } = await db.functions.invoke("play", {
      body: { mode, kind, id, version, input },
      timeout: 12000,
    });
    if (error || !data?.game) throw Error();
    const game: Game = data.game;
    // A finished ranked game still belongs in history after the player moves on.
    if (game.done) {
      record(game, data.id, true);
      void mobileQuery.invalidateQueries();
    }
    if (mine !== turn) return false;
    session.setState({
      game,
      id: data.id,
      ranked: true,
      offset: data.server - Date.now(),
      busy: false,
    });
    return true;
  } catch {
    if (mine !== turn) return false;
    session.setState({
      busy: false,
      error: "Connection interrupted. Reconnect to sync the server clock.",
    });
    return false;
  }
}
export function replay(g: Game) {
  turn++;
  local = start(
    g.answers.map((a) => a.p),
    "Daily",
    Date.now(),
  );
  session.setState({
    game: visible(local),
    ranked: false,
    id: String(Date.now()),
    offset: 0,
    busy: false,
    error: "",
  });
}
