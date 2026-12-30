import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";
import { create } from "zustand";
import { arrive } from "./arrival";
import { QueryClient, useQuery } from "@tanstack/react-query";
export const mobileQuery = new QueryClient();
const url = process.env.EXPO_PUBLIC_SUPABASE_URL,
  key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const db =
  url && key
    ? createClient(url, key, {
        auth: {
          flowType: "pkce",
          storage: AsyncStorage,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;
export const identity = create(() => ({ id: "" }));
db?.auth.onAuthStateChange((_event, session) =>
  identity.setState({ id: session?.user.id || "" }),
);
if (db && Platform.OS === "web" && typeof window !== "undefined")
  void arrive(
    window.location.href,
    (code) => db.auth.exchangeCodeForSession(code),
    (path) => window.history.replaceState(null, "", path),
  );
export function useProfile() {
  const id = identity((s) => s.id);
  return useQuery({
    queryKey: ["profile", id],
    enabled: !!id,
    queryFn: async () =>
      (
        await db!
          .from("profiles")
          .select("*")
          .eq("id", id)
          .single()
          .throwOnError()
      ).data,
  });
}
