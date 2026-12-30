import { Progress } from "../../src/progress";
import { db, identity } from "../../src/auth";
import { useRouter } from "expo-router";
import { Button, Page, T, Card } from "../../src/ui";
import { historyStore, session, save } from "../../src/game/store";
export default function Profile() {
  const id = identity((s) => s.id);
  const { runs, saved } = historyStore(),
    r = useRouter();
  const answers = runs.flatMap((g) => g.answers);
  return (
    <Page title="Profile" tabs>
      <Progress />
      {db && (
        <Button
          label={id ? "Account" : "Sign in or register"}
          onPress={() => r.push("/account")}
        />
      )}
      <Card>
        <T heavy>Device history · Last 100 games</T>
        <T>
          {runs.length} games · {answers.filter((a) => a.points).length} of{" "}
          {answers.length} correct
        </T>
        <Button quiet label="Settings" onPress={() => r.push("/settings")} />
      </Card>
      <T size={21} heavy>
        My Words · {saved.length}
      </T>
      {saved.length === 0 && (
        <T>Save words from a review to study them here.</T>
      )}
      {saved.map((p) => (
        <Card key={p.word}>
          <T heavy>{p.word}</T>
          <T>{p.definition}</T>
          <T>{p.example}</T>
          <Button quiet label="Remove" onPress={() => save(p)} />
        </Card>
      ))}
      <T size={21} heavy>
        Recent games
      </T>
      {runs.map((g) => (
        <Button
          quiet
          key={g.id}
          label={
            g.date.slice(0, 10) + " · " + g.mode + " · " + g.score + " pts"
          }
          onPress={() => {
            session.setState({ game: g });
            r.push("/results");
          }}
        />
      ))}
    </Page>
  );
}
