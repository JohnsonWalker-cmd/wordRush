import { useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter, Redirect } from "expo-router";
import {
  Bookmark,
  House,
  Share2,
  Trophy,
  type LucideIcon,
} from "lucide-react-native";
import { Button, Card, Page, T, useColors } from "../src/ui";
import { identity } from "../src/auth";
import { useRanked } from "../src/competition";
import { shareResult } from "../src/share";
import {
  session,
  save,
  historyStore,
  replay,
  begin,
  type RecordGame,
} from "../src/game/store";
function Action({
  icon: Icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 56,
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
      }}
    >
      <Icon size={22} color={c.accent} />
      <T size={14} color={c.accent}>
        {label}
      </T>
    </Pressable>
  );
}
export default function Results() {
  // Keep this round on screen while the next one loads into the session.
  const [{ game: g, ranked: live }] = useState(() => session.getState());
  const [sent, notify] = useState("");
  const r = useRouter(),
    c = useColors(),
    id = identity((s) => s.id),
    next = useRanked("Classic", "replace"),
    saved = historyStore((s) => s.saved),
    runs = historyStore((s) => s.runs);
  if (!g?.done) return <Redirect href="/" />;
  // Games opened from history carry their own ranked flag.
  const ranked = (g as Partial<RecordGame>).ranked ?? live;
  const correct = g.answers.filter((a) => a.points).length;
  let chain = 0,
    longest = 0;
  for (const a of g.answers) {
    chain = a.points ? chain + 1 : 0;
    longest = Math.max(chain, longest);
  }
  const best = Math.max(
    0,
    ...runs.filter((run) => run.mode === g.mode).map((run) => run.score),
  );
  const total = `${correct}/${g.answers.length} correct`;
  const board = () => r.replace("/ranks");
  const again = () => {
    replay(g);
    r.replace("/game");
  };
  return (
    <Page title="Round complete">
      <Card>
        <View style={{ alignItems: "center", gap: 6 }}>
          <T color={c.muted}>
            {g.mode}
            {g.mode === "Practice" ? "" : ranked ? " · Ranked" : " · Unranked"}
          </T>
          <T size={36} heavy>
            {g.score} points
          </T>
          <T color={g.score === best && best > 0 ? c.accent : c.muted}>
            {g.score === best && best > 0
              ? "★ Device best"
              : `Device best · ${best}`}
          </T>
          <T style={{ textAlign: "center" }}>
            {total} ·{" "}
            {Math.round((100 * correct) / Math.max(1, g.answers.length))}% ·
            Longest chain {longest}
          </T>
        </View>
        {next.error && (
          <T accessibilityLiveRegion="polite">
            Could not start a ranked game. Check your connection and try again.
          </T>
        )}
        {g.mode === "Practice" ? (
          <Button
            label="Practice again"
            onPress={() => r.replace("/practice")}
          />
        ) : g.mode === "Daily" ? (
          ranked ? (
            <>
              <Button label="See leaderboard" onPress={board} />
              <Button quiet label="Replay unranked" onPress={again} />
            </>
          ) : (
            <Button label="Replay unranked" onPress={again} />
          )
        ) : ranked && id ? (
          <Button
            label="Play ranked again"
            disabled={next.busy}
            onPress={next.play}
          />
        ) : (
          <Button
            label={id ? "Play again · Unranked" : "Play again"}
            onPress={() => {
              begin("Classic");
              r.replace("/game");
            }}
          />
        )}
        <View style={{ flexDirection: "row" }}>
          <Action icon={House} label="Home" onPress={() => r.replace("/")} />
          {ranked && g.mode === "Classic" && (
            <Action icon={Trophy} label="Leaderboard" onPress={board} />
          )}
          <Action
            icon={Share2}
            label="Share"
            onPress={async () => {
              const outcome = await shareResult(
                `WordRush · ${g.mode} · ${g.score} points · ${total}`,
              );
              notify(
                outcome === "copied"
                  ? "Result copied. Paste it anywhere to share."
                  : outcome === "failed"
                    ? "Could not share your result."
                    : "",
              );
            }}
          />
        </View>
        {sent && (
          <T
            size={14}
            accessibilityLiveRegion="polite"
            style={{ textAlign: "center" }}
          >
            {sent}
          </T>
        )}
      </Card>
      <T size={22} heavy>
        Word review
      </T>
      {g.answers.map(({ p, input, result, points }) => {
        const kept = saved.some((x) => x.word === p.word);
        return (
          <Card key={p.word}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <T heavy style={{ flex: 1 }}>
                {p.word} · {result} +{points}
              </T>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  kept
                    ? `Remove ${p.word} from My Words`
                    : `Save ${p.word} to My Words`
                }
                accessibilityState={{ selected: kept }}
                onPress={() => save(p)}
                style={{
                  width: 48,
                  height: 48,
                  margin: -10,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Bookmark
                  color={c.accent}
                  fill={kept ? c.accent : "transparent"}
                />
              </Pressable>
            </View>
            <T>
              {p.mask} → {input || "—"}
            </T>
            <T>{p.definition}</T>
            <T>{p.example}</T>
          </Card>
        );
      })}
    </Page>
  );
}
