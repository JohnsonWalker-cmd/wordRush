import { Children, useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  FileText,
  Monitor,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  UserRound,
  Vibrate,
  Volume2,
  type LucideIcon,
} from "lucide-react-native";
import { db, identity, useProfile } from "../src/auth";
import { flag } from "../src/countries";
import { Page, Segments, T, purple, usePrefs, useColors } from "../src/ui";
function Group({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: 8 }}>
      <T
        heavy
        size={14}
        color={c.muted}
        accessibilityRole="header"
        style={{ marginLeft: 6 }}
      >
        {title}
      </T>
      <View
        style={{
          backgroundColor: c.card,
          borderRadius: 22,
          paddingHorizontal: 16,
        }}
      >
        {Children.toArray(children).map((child, i) => (
          <View
            key={i}
            style={{ borderTopWidth: i ? 1 : 0, borderColor: c.soft }}
          >
            {child}
          </View>
        ))}
      </View>
    </View>
  );
}
function Line({
  icon: Icon,
  label,
  note,
  end,
}: {
  icon: LucideIcon;
  label: string;
  note?: string;
  end?: ReactNode;
}) {
  const c = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 13,
        minHeight: 64,
        paddingVertical: 10,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 13,
          backgroundColor: c.soft,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon size={21} color={c.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <T heavy>{label}</T>
        {note && (
          <T size={13} color={c.muted}>
            {note}
          </T>
        )}
      </View>
      {end}
    </View>
  );
}
function Toggle({
  icon,
  label,
  note,
  name,
}: {
  icon: LucideIcon;
  label: string;
  note: string;
  name: "motion" | "haptic" | "sound";
}) {
  const on = usePrefs((s) => s[name]);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={note}
      aria-checked={on}
      onPress={() => usePrefs.setState({ [name]: !on })}
    >
      <Line
        icon={icon}
        label={label}
        note={note}
        end={
          <View
            style={{
              width: 50,
              height: 30,
              borderRadius: 15,
              padding: 3,
              alignItems: on ? "flex-end" : "flex-start",
              backgroundColor: on ? purple : "#8583a3",
            }}
          >
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: "white",
              }}
            />
          </View>
        }
      />
    </Pressable>
  );
}
function Link({
  icon,
  label,
  note,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  note?: string;
  onPress: () => void;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={note}
      onPress={onPress}
    >
      <Line
        icon={icon}
        label={label}
        note={note}
        end={<ChevronRight size={20} color={c.muted} />}
      />
    </Pressable>
  );
}
function Details({
  icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  const c = useColors(),
    [open, show] = useState(false),
    Arrow = open ? ChevronUp : ChevronDown;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        aria-expanded={open}
        onPress={() => show(!open)}
      >
        <Line
          icon={icon}
          label={label}
          end={<Arrow size={20} color={c.muted} />}
        />
      </Pressable>
      {open && <View style={{ gap: 10, paddingBottom: 18 }}>{children}</View>}
    </>
  );
}
function Fact({ name, value }: { name: string; value: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      <T size={15} color={c.muted} style={{ flex: 1 }}>
        {name}
      </T>
      <T size={15} style={{ flex: 1, textAlign: "right" }}>
        {value}
      </T>
    </View>
  );
}
export default function Settings() {
  const theme = usePrefs((s) => s.theme),
    id = identity((s) => s.id),
    { data: profile } = useProfile(),
    r = useRouter(),
    c = useColors();
  return (
    <Page title="Settings" back>
      {db && (
        <Group title="Account">
          <Link
            icon={UserRound}
            label={
              !id
                ? "Sign in or register"
                : profile
                  ? `${profile.country_code === "ZZ" ? "" : flag(profile.country_code) + " "}${profile.username}`
                  : "Your account"
            }
            note={
              id
                ? "Edit profile, sign out or delete account"
                : "Play ranked games and join the leaderboard"
            }
            onPress={() => r.push("/account")}
          />
        </Group>
      )}
      <Group title="Appearance">
        <View style={{ paddingVertical: 16, gap: 12 }}>
          <T heavy>Theme</T>
          <Segments
            role="radio"
            label="Theme"
            value={theme}
            onChange={(next) => usePrefs.setState({ theme: next })}
            options={[
              { value: "System", icon: Monitor },
              { value: "Light", icon: Sun },
              { value: "Dark", icon: Moon },
            ]}
          />
        </View>
        <Toggle
          icon={Sparkles}
          name="motion"
          label="Animations"
          note="Screen transitions and effects"
        />
      </Group>
      <Group title="Sound and touch">
        <Toggle
          icon={Volume2}
          name="sound"
          label="Sound effects"
          note="Play a pop for correct answers"
        />
        <Toggle
          icon={Vibrate}
          name="haptic"
          label="Vibration"
          note="Feel each right or wrong answer"
        />
      </Group>
      <Group title="Help and privacy">
        <Link
          icon={CircleHelp}
          label="How to play"
          note="See the introduction again"
          onPress={() => {
            usePrefs.setState({ intro: false });
            r.replace("/");
          }}
        />
        <Details icon={Trophy} label="Scoring">
          <Fact name="Easy, Medium, Hard" value="10, 25, 50 points" />
          <Fact name="Time bonus" value="1 point per second left" />
          <Fact name="Chain of 5, 10, 15, 20" value="+30, +75, +125, +200" />
          <Fact name="Hint" value="Up to −5 points" />
          <T size={14} color={c.muted}>
            If a hint finishes the word, you earn zero and your chain resets.
          </T>
        </Details>
        <Details icon={ShieldCheck} label="Your data">
          <T size={15}>
            On this device: anyone using it can see saved words and the latest
            100 games, even after you sign out.
          </T>
          <T size={15}>
            Online: ranked play sends your answers to Supabase. Your username,
            country and competitive scores are public.
          </T>
        </Details>
        <Link
          icon={FileText}
          label="Privacy policy"
          onPress={() => r.push("/privacy")}
        />
      </Group>
    </Page>
  );
}
