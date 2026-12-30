import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { db, identity } from "./auth";
import { abandon, remote, session } from "./game/store";
import { Button, Card, Row, T, useColors } from "./ui";
export function useRanked(
  mode: "Classic" | "Daily",
  go: "push" | "replace" = "push",
) {
  const r = useRouter(),
    { busy, error, starting } = session();
  const [tried, attempt] = useState(false),
    pending = useRef<object | null>(null);
  // Leaving the screen cancels a start that has not been answered yet.
  useFocusEffect(
    useCallback(
      () => () => {
        if (pending.current) abandon();
        pending.current = null;
      },
      [],
    ),
  );
  async function play() {
    if (session.getState().busy) return;
    attempt(true);
    const request = {};
    pending.current = request;
    const started = await remote(mode, "start");
    if (pending.current === request) pending.current = null;
    if (started) {
      attempt(false);
      r[go](session.getState().game?.done ? "/results" : "/game");
    }
  }
  return { play, busy, error: tried && starting === mode ? error : "" };
}
function Countdown() {
  const [now, tick] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <T>
      Resets in{" "}
      {new Date(86399999 - (now % 86400000)).toISOString().slice(11, 19)} · One
      ranked attempt per UTC day. The clock keeps running if you leave.
    </T>
  );
}
export function Competition() {
  const id = identity((s) => s.id),
    r = useRouter(),
    c = useColors(),
    { play, busy, error } = useRanked("Daily");
  return (
    <Card>
      <Row>
        <CalendarDays color={c.accent} />
        <T heavy>Daily Challenge</T>
        <T color={c.muted}>15 words</T>
      </Row>
      {!db ? (
        <T color={c.muted}>
          Local edition · Connect Supabase to enable worldwide play.
        </T>
      ) : !id ? (
        <Button
          quiet
          label="Sign in to play Daily"
          onPress={() => r.push("/account")}
        />
      ) : (
        <>
          <Countdown />
          {error && <T accessibilityLiveRegion="polite">{error}</T>}
          <Button label="Play or resume Daily" disabled={busy} onPress={play} />
        </>
      )}
    </Card>
  );
}
