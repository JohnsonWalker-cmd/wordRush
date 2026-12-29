import { Share } from "react-native";
import { useRouter, Redirect } from "expo-router";
import { Button, Card, Page, T } from "../src/ui";
import { session, save, historyStore, replay, begin } from "../src/game/store";
export default function Results() {
  const g = session((s) => s.game),
    r = useRouter(),
    saved = historyStore((s) => s.saved);
  const runs = historyStore((s) => s.runs);
  if (!g?.done) return <Redirect href="/" />;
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
  const summary =
    g.mode +
    " · " +
    g.score +
    " points · " +
    correct +
    "/" +
    g.answers.length +
    " correct";
  return (
    <Page title="Round complete">
      <Card>
        <T size={24} heavy>
          {summary}
        </T>
        <T>
          {Math.round((100 * correct) / g.answers.length)}% accuracy ·{" "}
          {g.answers.length - correct} missed or assisted
        </T>
        <T>
          Longest chain · {longest} / {g.answers.at(-1)?.p.level}
        </T>
        <T>
          {g.score === best && best > 0 ? "★ " : ""}Device best · {best} points
        </T>
        {g.mode !== "Daily" && (
          <Button
            label={
              g.mode === "Practice" ? "Practice again" : "Play again · Unranked"
            }
            onPress={() => {
              if (g.mode === "Practice") r.replace("/practice");
              else {
                begin("Classic");
                r.replace("/game");
              }
            }}
          />
        )}
        <Button quiet label="Leaderboard" onPress={() => r.replace("/ranks")} />
        <Button label="Home" onPress={() => r.replace("/")} />
        {g.mode === "Daily" && (
          <Button
            label="Replay unranked"
            onPress={() => {
              replay(g);
              r.replace("/game");
            }}
          />
        )}
        <Button
          quiet
          label="Share result"
          onPress={() => Share.share({ message: "WordRush · " + summary })}
        />
      </Card>
      <T size={22} heavy>
        Word review
      </T>
      {g.answers.map(({ p, input, result, points }) => (
        <Card key={p.word}>
          <T heavy>
            {p.word} · {result} +{points}
          </T>
          <T>
            {p.mask} → {input || "—"}
          </T>
          <T>{p.definition}</T>
          <T>{p.example}</T>
          <Button
            quiet
            label={
              saved.some((x) => x.word === p.word)
                ? "Remove from My Words"
                : "Save word"
            }
            onPress={() => save(p)}
          />
        </Card>
      ))}
    </Page>
  );
}
