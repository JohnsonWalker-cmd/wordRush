import { Progress } from "../../src/progress";
import { Board } from "../../src/ranking";
import { Competition } from "../../src/competition";
import { useProfile } from "../../src/auth";
import { Pressable, View } from "react-native";
import {
  Settings,
  Trophy,
  GraduationCap,
  ChevronRight,
  UserRound,
  Zap,
} from "lucide-react-native";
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
    runs = historyStore((s) => s.runs);
  const { data: profile } = useProfile();
  const best = Math.max(
    0,
    ...runs.filter((g) => g.mode === "Classic").map((g) => g.score),
  );
  if (!intro) return <Intro />;
  return (
    <Page>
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
            <T color="white">Best {best}</T>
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
        <Button
          bright
          label={profile ? "Play unranked" : "Play Classic"}
          onPress={() => {
            begin("Classic");
            r.push("/game");
          }}
        />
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
