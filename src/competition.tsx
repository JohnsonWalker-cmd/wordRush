import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { db, identity } from "./auth";
import { remote, session } from "./game/store";
import { Button, Card, Row, T, useColors } from "./ui";
export function useRanked(
  mode: "Classic" | "Daily",
  go: "push" | "replace" = "push",
) {
  const r = useRouter(),
    { busy, error } = session();
  const [tried, attempt] = useState(false);
  async function play() {
    attempt(true);
    if (await remote(mode, "start")) {
      attempt(false);
      r[go](session.getState().game?.done ? "/results" : "/game");
    }
  }
  return { play, busy, error: tried ? error : "" };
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
