import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { Medal, Flame, Lock } from "lucide-react-native";
import { Card, Row, T, useColors } from "./ui";
import { db, identity, useProfile } from "./auth";
import { flag } from "./countries";
export function Progress() {
  const { data: p } = useProfile(),
    c = useColors();
  if (!p) return null;
  const limits = [0, 500, 1500, 3000, 6000, 10000, 20000],
    tier = limits.filter((x) => p.xp >= x).length - 1,
    next = limits[tier + 1];
  const title = [
    "Beginner",
    "Apprentice",
    "Word Explorer",
    "Word Specialist",
    "Word Master",
    "Grandmaster",
    "Legend",
  ][tier];
  const streak =
    p.last_day >= new Date(Date.now() - 86400000).toISOString().slice(0, 10)
      ? p.streak
      : 0;
  return (
    <Card>
      <Row>
        <T heavy>
          {flag(p.country_code)} {title}
        </T>
        <Row>
          <Flame color="#F97316" />
          <T>{streak} days</T>
        </Row>
      </Row>
      <View style={{ height: 9, borderRadius: 10, backgroundColor: c.soft }}>
        <View
          style={{
            height: 9,
            borderRadius: 10,
            backgroundColor: c.accent,
            width: next
              ? `${(100 * (p.xp - limits[tier])) / (next - limits[tier])}%`
              : "100%",
          }}
        />
      </View>
      <T>
        {p.xp} XP {next ? "· " + (next - p.xp) + " to next title" : ""}
      </T>
      <T>Ranked best · {p.best} points</T>
    </Card>
  );
}
export function Badges() {
  const id = identity((s) => s.id),
    p = useProfile(),
    c = useColors();
  const q = useQuery({
    queryKey: ["stats", id],
    enabled: !!id,
    queryFn: async () => (await db!.rpc("player_stats").throwOnError()).data,
  });
  const s = q.data;
  const badges: [string, string, number, number][] = [
    ["First Steps", "Complete a ranked game", s?.games, 1],
    ["Perfect Five", "Answer five in a row", s?.chain, 5],
    ["Unstoppable", "Answer twenty in a row", s?.chain, 20],
    ["Vocabulary Beginner", "Correct answers", s?.correct, 100],
    ["Word Collector", "Correct answers", s?.correct, 500],
    ["Vocabulary Master", "Correct answers", s?.correct, 1000],
    ["Speedster", "Answer correctly in under 2s", s?.fast, 1],
    ["Perfect Game", "Complete a flawless Daily", s?.perfect, 1],
    ["Dedicated", "Consecutive UTC days", p.data?.longest, 7],
    ["Committed", "Consecutive UTC days", p.data?.longest, 30],
  ];
  return (
    <>
      {!id ? (
        <T>Achievements count verified games. Guest rounds stay local.</T>
      ) : !s ? (
        <T>{q.isError ? "Could not load statistics." : "Loading progress…"}</T>
      ) : (
        <T>
          {s.games} ranked games · {s.correct}/{s.attempts} correct
        </T>
      )}
      {badges.map(([title, description, value = 0, goal]) => {
        const Icon = value >= goal ? Medal : Lock;
        return (
          <Card key={title}>
            <Row>
              <Icon color={value >= goal ? "#ef9922" : c.muted} />
              <T heavy style={{ flex: 1 }}>
                {title}
              </T>
              <T>{value >= goal ? "Unlocked" : value + "/" + goal}</T>
            </Row>
            <T color={c.muted}>{description}</T>
          </Card>
        );
      })}
    </>
  );
}
