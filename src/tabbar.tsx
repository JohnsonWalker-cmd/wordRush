import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { BlurView } from "expo-blur";
import { useContext } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { T, useColors } from "./ui";
export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const c = useColors(),
    dark = c.ink === "#fff",
    inset = useContext(SafeAreaInsetsContext)?.bottom ?? 0,
    // Android draws a plain tint instead of a blur, so it needs more cover.
    cover = Platform.OS === "android" ? 0.94 : 0.68;
  return (
    <View
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: 14,
        paddingBottom: Math.max(inset, 12),
        alignItems: "center",
        pointerEvents: "box-none",
      }}
    >
      <View
        style={{
          width: "100%",
          maxWidth: 460,
          borderRadius: 32,
          boxShadow: `0px 8px 24px rgba(16, 17, 38, ${dark ? 0.5 : 0.18})`,
        }}
      >
        <BlurView
          intensity={60}
          tint={dark ? "dark" : "light"}
          style={{ borderRadius: 32, overflow: "hidden" }}
        >
          <View
            accessibilityRole="tablist"
            style={{
              flexDirection: "row",
              padding: 5,
              borderRadius: 32,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: dark
                ? "rgba(255, 255, 255, 0.22)"
                : "rgba(23, 24, 47, 0.12)",
              backgroundColor: dark
                ? `rgba(27, 29, 56, ${cover})`
                : `rgba(255, 255, 255, ${cover})`,
            }}
          >
            {state.routes.map((route, i) => {
              const { options } = descriptors[route.key],
                on = state.index === i,
                color = on ? c.accent : c.muted,
                title = options.title ?? route.name;
              return (
                <Pressable
                  key={route.key}
                  accessibilityRole="tab"
                  accessibilityLabel={title}
                  aria-selected={on}
                  onPress={() => {
                    const event = navigation.emit({
                      type: "tabPress",
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!on && !event.defaultPrevented)
                      navigation.navigate(route.name, route.params);
                  }}
                  style={{
                    flex: 1,
                    minHeight: 52,
                    gap: 2,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 27,
                    backgroundColor: on
                      ? dark
                        ? "rgba(180, 166, 255, 0.18)"
                        : "rgba(96, 64, 235, 0.12)"
                      : "transparent",
                  }}
                >
                  {options.tabBarIcon?.({ focused: on, color, size: 22 })}
                  <T
                    size={11}
                    color={color}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.2}
                  >
                    {title}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </BlurView>
      </View>
    </View>
  );
}
