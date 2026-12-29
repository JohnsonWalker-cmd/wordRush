import { Platform, TextInput } from "react-native";
import { useState } from "react";
import * as Browser from "expo-web-browser";
import { useRouter } from "expo-router";
import { Button, Card, T, useColors } from "./ui";
import { db, useProfile, mobileQuery } from "./auth";
export function Providers() {
  const [message, notify] = useState(""),
    r = useRouter();
  async function open(provider: "google" | "apple") {
    if (!db) return;
    try {
      const redirectTo = "wordrush://account";
      const { data, error } = await db.auth.signInWithOAuth({
        provider,
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) throw error;
      const result = await Browser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== "success") return;
      const code = new URL(result.url).searchParams.get("code");
      if (!code) throw Error("Provider did not return an authorization code.");
      const exchange = await db.auth.exchangeCodeForSession(code);
      if (exchange.error) throw exchange.error;
      r.replace("/account");
    } catch {
      notify("Could not sign in. Check your connection and provider setup.");
    }
  }
  if (Platform.OS === "web") return null;
  return (
    <>
      {process.env.EXPO_PUBLIC_GOOGLE_ENABLED === "true" && (
        <Button
          label="Continue with Google"
          quiet
          onPress={() => open("google")}
        />
      )}
      {Platform.OS === "ios" &&
        process.env.EXPO_PUBLIC_APPLE_ENABLED === "true" && (
          <Button
            label="Continue with Apple"
            quiet
            onPress={() => open("apple")}
          />
        )}
      {message && <T>{message}</T>}
    </>
  );
}
export function EditProfile() {
  const { data: p } = useProfile(),
    c = useColors();
  const [name, set] = useState<string>(),
    [country, choose] = useState<string>(),
    [message, notify] = useState("");
  if (!p) return null;
  const style = {
    padding: 14,
    backgroundColor: c.soft,
    color: c.ink,
    borderRadius: 12,
  };
  return (
    <Card>
      <T>Username</T>
      <TextInput
        accessibilityLabel="Username"
        style={style}
        value={name ?? p.username}
        onChangeText={set}
      />
      <T>Country code · One change per 30 days</T>
      <TextInput
        accessibilityLabel="Country"
        style={style}
        maxLength={2}
        value={country ?? p.country_code}
        onChangeText={(v) => choose(v.toUpperCase())}
      />
      {message && <T>{message}</T>}
      <Button
        label="Save profile"
        onPress={async () => {
          const handle = name ?? p.username,
            code = country ?? p.country_code;
          if (
            !/^[A-Za-z0-9_]{3,20}$/.test(handle) ||
            !/^[A-Z]{2}$/.test(code) ||
            code === "ZZ"
          )
            return notify(
              "Enter a valid username and two-letter country code.",
            );
          const { error } = await db!.rpc("edit_profile", {
            handle,
            country: code,
          });
          notify(
            error
              ? error.code === "23505"
                ? "Username already taken."
                : error.message
              : "Profile updated.",
          );
          if (!error) await mobileQuery.invalidateQueries();
        }}
      />
    </Card>
  );
}
