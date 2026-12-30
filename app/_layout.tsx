import { useEffect } from "react";
import { Platform } from "react-native";
import "../global.css";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  useFonts,
  Nunito_700Bold,
  Nunito_900Black,
} from "@expo-google-fonts/nunito";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { useColors, usePrefs } from "../src/ui";
import { mobileQuery } from "../src/auth";
export default function Layout() {
  const c = useColors(),
    motion = usePrefs((s) => s.motion);
  const [ready, error] = useFonts({
    Bold: Nunito_700Bold,
    Black: Nunito_900Black,
  });
  // The browser paints this behind the app, so it must match the chosen theme.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    document.documentElement.style.backgroundColor = c.bg;
    document.body.style.backgroundColor = c.bg;
  }, [c.bg]);
  if (!ready && !error) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={mobileQuery}>
        <StatusBar style={c.ink === "#fff" ? "light" : "dark"} />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: motion ? "default" : "none",
            contentStyle: { backgroundColor: c.bg },
          }}
        />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
