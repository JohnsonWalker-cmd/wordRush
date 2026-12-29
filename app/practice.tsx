import { useState } from "react";
import { useRouter } from "expo-router";
import { Button, Page, T } from "../src/ui";
import { begin } from "../src/game/store";
import { levels } from "../supabase/functions/_shared/engine";
import words from "../src/game/words.json";
export default function Practice() {
  const r = useRouter(),
    [level, setLevel] = useState("Easy"),
    [category, setCategory] = useState("All"),
    [timed, toggle] = useState(false);
  return (
    <Page title="Practice" back>
      <T>Unlimited lives and hints · Offline</T>
      {levels.map((l) => (
        <Button
          key={l}
          label={l}
          quiet={level !== l}
          onPress={() => {
            setLevel(l);
            setCategory("All");
          }}
        />
      ))}
      <T heavy>Category</T>
      {[
        "All",
        ...new Set(
          words
            .filter((w) => w.level === level && w.active)
            .map((w) => w.category),
        ),
      ].map((k) => (
        <Button
          key={k}
          label={k}
          quiet={category !== k}
          onPress={() => setCategory(k)}
        />
      ))}
      <Button
        quiet
        label={"Timer · " + (timed ? "On" : "Off")}
        onPress={() => toggle(!timed)}
      />
      <Button
        bright
        label="Start practice"
        onPress={() => {
          begin("Practice", level, category, timed);
          r.replace("/game");
        }}
      />
    </Page>
  );
}
