import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { db, identity } from "./auth";
import { remote, session } from "./game/store";
import { Button, Card, Row, T, useColors } from "./ui";
export function Competition() {
  const id = identity((s) => s.id),
    r = useRouter(),
    c = useColors(),
    { busy, error } = session();
  const [now, tick] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  async function play(mode: "Classic" | "Daily") {
    if (await remote(mode, "start"))
      r.push(session.getState().game?.done ? "/results" : "/game");
  }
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
        <Button label="Sign in to compete" onPress={() => r.push("/account")} />
      ) : (
        <>
          <T>
            Resets in{" "}
            {new Date(86399999 - (now % 86400000)).toISOString().slice(11, 19)}{" "}
            · One ranked attempt per UTC day. Ranked clocks keep running when
            you leave.
          </T>
          {error && <T>{error}</T>}
          <Button
            label="Play or resume Daily"
            disabled={busy}
            onPress={() => play("Daily")}
          />
          <Button
            quiet
            label="Ranked Classic"
            disabled={busy}
            onPress={() => play("Classic")}
          />
        </>
      )}
    </Card>
  );
}
