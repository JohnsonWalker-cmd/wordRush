import {
  Pressable,
  Text,
  View,
  ScrollView,
  TextInput,
  useColorScheme,
  type TextInputProps,
  type TextProps,
} from "react-native";
import { useContext, useState } from "react";
import {
  SafeAreaInsetsContext,
  SafeAreaView,
} from "react-native-safe-area-context";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { ChevronLeft, Eye, EyeOff, type LucideIcon } from "lucide-react-native";
export const usePrefs = create(
  persist(
    () => ({
      theme: "System",
      haptic: true,
      sound: true,
      intro: false,
      motion: true,
    }),
    { name: "prefs", storage: createJSONStorage(() => AsyncStorage) },
  ),
);
export const purple = "#6040eb",
  gold = "#ffcf48";
export function useColors() {
  const theme = usePrefs((s) => s.theme),
    system = useColorScheme();
  return theme === "Dark" || (theme === "System" && system === "dark")
    ? {
        bg: "#101126",
        card: "#1B1D38",
        ink: "#fff",
        muted: "#c1bee0",
        soft: "#34305c",
        accent: "#b4a6ff",
      }
    : {
        bg: "#f8f9ff",
        card: "white",
        ink: "#17182f",
        muted: "#626381",
        soft: "#ebe7ff",
        accent: purple,
      };
}
export function T({
  size = 16,
  color,
  heavy,
  ...props
}: TextProps & { size?: number; color?: string; heavy?: boolean }) {
  const c = useColors();
  return (
    <Text
      {...props}
      style={[
        {
          fontSize: size,
          color: color || c.ink,
          fontFamily: heavy ? "Black" : "Bold",
        },
        props.style,
      ]}
    />
  );
}
export function Row({ children }: { children: React.ReactNode }) {
  return (
    <View className="flex-row items-center justify-between gap-2">
      {children}
    </View>
  );
}
export function Card({
  children,
  bg,
}: {
  children: React.ReactNode;
  bg?: string;
}) {
  const c = useColors();
  return (
    <View
      style={{
        backgroundColor: bg || c.card,
        padding: 18,
        borderRadius: 24,
        gap: 12,
      }}
    >
      {children}
    </View>
  );
}
export function Button({
  label,
  onPress,
  quiet,
  bright,
  danger,
  disabled,
}: {
  label: string;
  onPress: () => void;
  quiet?: boolean;
  bright?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  const c = useColors(),
    [pressed, press] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => press(true)}
      onPressOut={() => press(false)}
      // NativeWind drops function styles on devices, so track presses here.
      style={{
        opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        backgroundColor: danger
          ? "#c62828"
          : bright
            ? gold
            : quiet
              ? c.soft
              : purple,
        borderRadius: 17,
        minHeight: 50,
        padding: 12,
        alignItems: "center",
        justifyContent: "center",
        borderBottomWidth: quiet ? 0 : 4,
        borderColor: danger ? "#8e1b1b" : bright ? "#efa329" : "#4026ba",
      }}
    >
      <T
        heavy
        size={17}
        color={bright ? "#291c56" : quiet ? c.accent : "white"}
      >
        {label}
      </T>
    </Pressable>
  );
}
export function Segments({
  options,
  value,
  onChange,
  label,
  role = "tab",
}: {
  options: { value: string; icon?: LucideIcon }[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  role?: "tab" | "radio";
}) {
  const c = useColors();
  return (
    <View
      accessibilityRole={role === "tab" ? "tablist" : "radiogroup"}
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        padding: 4,
        borderRadius: 15,
        backgroundColor: c.soft,
      }}
    >
      {options.map(({ value: option, icon: Icon }) => {
        const on = option === value,
          color = on ? "white" : c.accent;
        return (
          <Pressable
            key={option}
            accessibilityRole={role}
            accessibilityLabel={option}
            aria-selected={role === "tab" ? on : undefined}
            aria-checked={role === "radio" ? on : undefined}
            onPress={() => onChange(option)}
            style={{
              flex: 1,
              flexDirection: "row",
              gap: 6,
              minHeight: 44,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 12,
              backgroundColor: on ? purple : "transparent",
            }}
          >
            {Icon && <Icon size={17} color={color} />}
            <T heavy size={15} color={color}>
              {option}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
export function Field({
  label,
  hint,
  secret,
  ...props
}: TextInputProps & { label: string; hint?: string; secret?: boolean }) {
  const c = useColors(),
    [shown, reveal] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T size={14}>{label}</T>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: c.card,
          borderColor: c.soft,
          borderWidth: 2,
          borderRadius: 15,
        }}
      >
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={label}
          accessibilityHint={hint}
          placeholderTextColor={c.muted}
          {...props}
          secureTextEntry={secret && !shown}
          style={{ flex: 1, color: c.ink, padding: 14, fontSize: 17 }}
        />
        {secret && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${shown ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onPress={() => reveal(!shown)}
            style={{ padding: 13 }}
          >
            {shown ? <EyeOff color={c.muted} /> : <Eye color={c.muted} />}
          </Pressable>
        )}
      </View>
      {hint && (
        <T size={13} color={c.muted}>
          {hint}
        </T>
      )}
    </View>
  );
}
export function Page({
  children,
  title,
  back = false,
  tabs = false,
}: {
  children: React.ReactNode;
  title?: string;
  back?: boolean;
  tabs?: boolean;
}) {
  const c = useColors(),
    r = useRouter(),
    inset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: c.bg }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: "100%",
          maxWidth: 560,
          alignSelf: "center",
          padding: 19,
          // Lets the last item scroll clear of the floating tab bar.
          paddingBottom: tabs ? 96 + Math.max(inset, 12) : 45,
          gap: 16,
          flexGrow: 1,
        }}
      >
        {title && (
          <View className="flex-row items-center gap-2">
            {back && (
              <Pressable
                accessibilityLabel="Back"
                hitSlop={10}
                onPress={() => (r.canGoBack() ? r.back() : r.replace("/"))}
              >
                <ChevronLeft color={c.ink} />
              </Pressable>
            )}
            <T heavy size={28}>
              {title}
            </T>
          </View>
        )}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
