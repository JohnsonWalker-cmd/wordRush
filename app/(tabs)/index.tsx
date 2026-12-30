import { Progress } from "../../src/progress";
import { Board } from "../../src/ranking";
import { Competition, useRanked } from "../../src/competition";
import { arrival } from "../../src/arrival";
import { db, identity, useProfile } from "../../src/auth";
import { Pressable, View } from "react-native";
import {
  Settings,
  Trophy,
  GraduationCap,
  ChevronRight,
  UserRound,
  Zap,
} from "lucide-react-native";
import { useEffect } from "react";
import { useRouter } from "expo-router";
import {
  Button,
  Page,
  Card,
  T,
  Row,
  usePrefs,
  useColors,
  purple,
  gold,
} from "../../src/ui";
import { Intro, Tiles } from "../../src/intro";
import { begin, historyStore } from "../../src/game/store";
export default function Home() {
  const r = useRouter(),
    c = useColors(),
    intro = usePrefs((s) => s.intro),
    runs = historyStore((s) => s.runs),
    id = identity((s) => s.id),
    outcome = arrival((s) => s.outcome),
    ranked = useRanked("Classic");
  const { data: profile } = useProfile();
  const best = Math.max(
    0,
    ...runs.filter((g) => g.mode === "Classic").map((g) => g.score),
  );
  const unranked = () => {
    begin("Classic");
    r.push("/game");
  };
  // The router remembers the address it opened with, including a used code.
  const { setParams } = r;
  useEffect(() => {
    if (!outcome) return;
    // Wait until the router has written its own address.
    const timer = setTimeout(() => setParams({ code: undefined }), 100);
    return () => clearTimeout(timer);
  }, [outcome, setParams]);
  // Someone arriving from an email needs the result before the introduction.
  if (!intro && !outcome) return <Intro />;
  return (
    <Page tabs>
      <Row>
        <Row>
          <View
            style={{ padding: 11, borderRadius: 22, backgroundColor: c.soft }}
          >
            <UserRound color={c.accent} />
          </View>
          <View>
            <T heavy size={20}>
              {profile?.username || "Guest"}
            </T>
            <T size={13} color={c.muted}>
              {profile?.country_code || "On this device"}
            </T>
          </View>
        </Row>
        <Pressable
          accessibilityLabel="Settings"
          hitSlop={10}
          onPress={() => r.push("/settings")}
        >
          <Settings color={c.ink} />
        </Pressable>
      </Row>
      {outcome === "signedIn" && !!id && (
        <Card>
          <T heavy size={18} accessibilityLiveRegion="polite">
            Email confirmed. You’re signed in!
          </T>
          <Button
            quiet
            label="Got it"
            onPress={() => arrival.setState({ outcome: "" })}
          />
        </Card>
      )}
      {(outcome === "confirmed" || outcome === "expired") && !id && (
        <Card>
          <T heavy size={18} accessibilityLiveRegion="polite">
            {outcome === "confirmed"
              ? "Email confirmed"
              : "This link has expired or was already used"}
          </T>
          <T color={c.muted}>
            {outcome === "confirmed"
              ? "Sign in with your email and password to start competing."
              : "Your email may already be confirmed, so try signing in."}
          </T>
          <Button label="Sign in" onPress={() => r.push("/account")} />
        </Card>
      )}
      <Progress />
      <Card bg={purple}>
        <Row>
          <Row>
            <Zap color={gold} fill={gold} size={19} />
            <T heavy color="white">
              CLASSIC
            </T>
          </Row>
          <Row>
            <Trophy color={gold} size={18} />
            <T color="white">Best {id ? (profile?.best ?? "–") : best}</T>
          </Row>
        </Row>
        <Tiles word="R_SH" />
        <T
          heavy
          size={34}
          style={{ textAlign: "center", letterSpacing: -1 }}
          color="white"
        >
          WordRush
        </T>
        <T color="white" style={{ textAlign: "center", marginBottom: 9 }}>
          Fill the blanks. Climb the ranks.
        </T>
        {id ? (
          <>
            {ranked.error && (
              <T color="white" accessibilityLiveRegion="polite">
                {ranked.error}
              </T>
            )}
            <Button
              bright
              label="Play Ranked Classic"
              disabled={ranked.busy}
              onPress={ranked.play}
            />
            <T color="white" size={13} style={{ textAlign: "center" }}>
              Counts towards the leaderboard. The clock keeps running if you
              leave.
            </T>
            <Button quiet label="Play unranked" onPress={unranked} />
          </>
        ) : (
          <>
            <Button bright label="Play Classic" onPress={unranked} />
            {db && (
              <Button
                quiet
                label="Sign in to compete"
                onPress={() => r.push("/account")}
              />
            )}
          </>
        )}
      </Card>
      <T heavy size={22}>
        More ways to play
      </T>
      <Pressable accessibilityRole="button" onPress={() => r.push("/practice")}>
        <Card>
          <Row>
            <Row>
              <GraduationCap color={c.accent} size={30} />
              <View>
                <T heavy size={18}>
                  Practice
                </T>
                <T color={c.muted} size={14}>
                  No pressure · Unlimited hints
                </T>
              </View>
            </Row>
            <ChevronRight color={c.muted} />
          </Row>
        </Card>
      </Pressable>
      <Competition />
      <Board preview />
    </Page>
  );
}
