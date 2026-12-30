import { View } from "react-native";
import { useState } from "react";
import { Zap, Timer, Trophy, Sparkles } from "lucide-react-native";
import { Button, Card, Page, T, gold, purple, usePrefs } from "./ui";
export function Tiles({ word }: { word: string }) {
  return (
    <View
      style={{
        alignSelf: "stretch",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 7,
        paddingVertical: 24,
      }}
    >
      {Array.from(word).map((letter, i) => (
        <View
          key={i}
          style={{
            transform: [
              { rotate: ["-11deg", "4deg", "-5deg", "10deg"][i] },
              { translateY: i === 0 || i === 3 ? 7 : -4 },
            ],
            backgroundColor: letter === "_" ? gold : "white",
            borderRadius: 13,
            borderBottomWidth: 6,
            borderColor: letter === "_" ? "#ea9a24" : "#c6bdfd",
            height: 66,
            width: "20%",
            maxWidth: 60,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <T color="#291c56" size={34} heavy>
            {letter}
          </T>
        </View>
      ))}
    </View>
  );
}
export function Intro() {
  const [step, setStep] = useState(0);
  const finish = () => usePrefs.setState({ intro: true });
  const Icon = [Zap, Timer, Trophy][step];
  return (
    <Page tabs>
      <View style={{ flex: 1, justifyContent: "center", gap: 22 }}>
        <T size={28} heavy style={{ textAlign: "center" }}>
          WordRush
        </T>
        <Card bg={purple}>
          <View style={{ alignItems: "center", paddingVertical: 22, gap: 10 }}>
            <Sparkles size={26} color={gold} />
            <Icon color="white" size={61} />
            <Tiles word={["B_OK", "T_ME", "R_NK"][step]} />
            <T size={14} color="white">
              {step + 1} / 3
            </T>
          </View>
        </Card>
        <T heavy size={28} style={{ textAlign: "center" }}>
          {["Complete the word", "Beat the clock", "Compete worldwide"][step]}
        </T>
        <T style={{ textAlign: "center", lineHeight: 25 }}>
          {
            [
              "Type only the missing letters. Tap a blank to edit it. For B_OK, enter O and hit Submit.",
              "Classic gives you three lives. A miss, skip or timeout costs one. Each hint costs five points.",
              "Ranked games require an account and a connection. Guest games stay on this device.",
            ][step]
          }
        </T>
        <Button
          label={step === 2 ? "Get Started" : "Next"}
          onPress={() => (step === 2 ? finish() : setStep(step + 1))}
        />
        <Button quiet label="Skip" onPress={finish} />
      </View>
    </Page>
  );
}
