import { useRouter } from "expo-router";
import { Button, Page, usePrefs, Card, T } from "../src/ui";
export default function Settings() {
  const p = usePrefs(),
    r = useRouter();
  return (
    <Page title="Settings" back>
      {["System", "Light", "Dark"].map((theme) => (
        <Button
          key={theme}
          quiet={theme !== p.theme}
          label={theme}
          onPress={() => usePrefs.setState({ theme })}
        />
      ))}
      {(["motion", "haptic", "sound"] as const).map((k) => (
        <Button
          key={k}
          quiet
          label={k.toUpperCase() + "  ·  " + (p[k] ? "On" : "Off")}
          onPress={() => usePrefs.setState({ [k]: !p[k] })}
        />
      ))}
      <Button
        quiet
        label="How to play"
        onPress={() => {
          usePrefs.setState({ intro: false });
          r.replace("/");
        }}
      />
      <Card>
        <T heavy>Scoring</T>
        <T>
          Earn 10, 25 or 50 points per word plus whole seconds left. Chains of
          5, 10, 15 and 20 add 30, 75, 125 and 200 points. A hint costs up to
          five points. If it finishes a word you earn zero and reset your chain.
        </T>
      </Card>
      <Card>
        <T heavy>Device privacy</T>
        <T>
          Anyone using this device can see saved words and the latest 100 games,
          even after sign-out. Ranked play sends answers to Supabase. Your
          username, country and competitive scores appear publicly.
        </T>
      </Card>
    </Page>
  );
}
