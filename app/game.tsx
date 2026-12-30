import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn } from "react-native-reanimated";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Heart } from "lucide-react-native";
import { Redirect, useRouter } from "expo-router";
import { Button, Card, Page, Row, T, usePrefs, useColors } from "../src/ui";
import { session, send, resume, remote } from "../src/game/store";
import { Keyboard } from "../src/game/keyboard";
export default function Play() {
  const { game: g, ranked, busy, error, offset } = session(),
    r = useRouter(),
    c = useColors();
  const [pause, stop] = useState(0);
  const [, tick] = useState(0);
  const now = (pause && !ranked ? pause : Date.now()) + offset;
  const p = g?.puzzle;
  const remaining = g && p ? Math.max(0, g.began + p.ms - now) : 0;
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 100);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!g || busy || error) return;
    if (g.done && now >= g.began) r.replace("/results");
    else if (!g.done && g.timed && !remaining) send(g, "timeout");
  }, [g, busy, error, now, remaining, r]);
  const player = useAudioPlayer(require("../assets/pop.wav")),
    prefs = usePrefs();
  const answer = g?.answers.at(-1);
  useEffect(() => {
    if (!answer) return;
    if (usePrefs.getState().haptic)
      Haptics.notificationAsync(
        answer.points
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Warning,
      ).catch(() => {});
    if (answer.points && usePrefs.getState().sound) {
      player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
    }
  }, [answer, player]);
  if (!g) return <Redirect href="/" />;
  if (pause)
    return (
      <Page title={ranked ? "Clock still running" : "Paused"}>
        <Button
          label="Resume"
          onPress={() => {
            if (!ranked) resume(Date.now() - pause);
            stop(0);
          }}
        />
        <Button quiet label="Leave game" onPress={() => r.replace("/")} />
      </Page>
    );
  const last = g.answers[g.answers.length - 1];
  const color =
    remaining <= 3000 ? "#ed4545" : remaining <= 5000 ? "#ed9020" : c.accent;
  return (
    <Page>
      <Row>
        <Button quiet label="Pause" onPress={() => stop(Date.now())} />
        <T heavy>
          {g.mode} · {g.answers.length + (g.done ? 0 : 1)}
        </T>
        <T heavy size={21}>
          {g.score} pts
        </T>
      </Row>
      <Row>
        <Row>
          {g.mode === "Classic" ? (
            [0, 1, 2].map((i) => (
              <Heart
                key={i}
                accessibilityLabel={i < g.lives ? "Life" : "Lost life"}
                color={i < g.lives ? "#ef4444" : c.muted}
                fill={i < g.lives ? "#ef4444" : "transparent"}
                size={21}
              />
            ))
          ) : (
            <T>{g.total} words</T>
          )}
        </Row>
        <T>{g.chain} in a row</T>
        <T color={c.accent}>{p?.level}</T>
      </Row>
      {error && (
        <Card>
          <T>{error}</T>
          <Button
            label="Reconnect"
            onPress={() => remote(g.mode, "sync", session.getState().id)}
          />
        </Card>
      )}
      {!p || g.began > now ? (
        last && (
          <Animated.View
            entering={prefs.motion ? FadeIn.duration(180) : undefined}
          >
            <Card>
              <T accessibilityLiveRegion="polite" size={26} heavy>
                {last.result} · +{last.points}
              </T>
              <T size={24}>{last.p.word}</T>
              <T>{last.p.definition}</T>
              <T>{last.p.example}</T>
              {p && last.p.level !== p.level && <T>{p.level} unlocked!</T>}
            </Card>
          </Animated.View>
        )
      ) : (
        <>
          {g.timed && (
            <Row>
              <View
                style={{
                  flex: 1,
                  backgroundColor: c.soft,
                  height: 9,
                  borderRadius: 8,
                }}
              >
                <View
                  style={{
                    backgroundColor: color,
                    height: 9,
                    borderRadius: 8,
                    width: ((100 * remaining) / p.ms + "%") as `${number}%`,
                  }}
                />
              </View>
              <T heavy color={color}>
                {remaining <= 3000 ? "Hurry! " : ""}
                {Math.ceil(remaining / 1000)}s
              </T>
            </Row>
          )}
          <T color={c.accent} heavy style={{ textAlign: "center" }}>
            {p.category.toUpperCase()}
          </T>
          <T size={19} style={{ textAlign: "center" }}>
            {p.definition}
          </T>
          <Keyboard
            key={g.answers.length}
            mask={p.mask}
            submit={(value) => send(g, "submit", value)}
            disabled={busy || !!error}
          >
            <Row>
              {g.mode !== "Daily" && (
                <Button
                  quiet
                  label={"Hint · " + (g.mode === "Practice" ? "∞" : g.hints)}
                  disabled={!g.hints || busy || !!error}
                  onPress={() => send(g, "hint")}
                />
              )}
              <Button
                quiet
                label={g.mode === "Classic" ? "Skip  −1 ♥" : "Skip"}
                disabled={busy || !!error}
                onPress={() => send(g, "skip")}
              />
            </Row>
          </Keyboard>
        </>
      )}
    </Page>
  );
}
