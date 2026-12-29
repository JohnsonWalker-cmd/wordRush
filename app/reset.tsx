import { useState } from "react";
import { TextInput } from "react-native";
import { useRouter, Redirect } from "expo-router";
import { Button, Page, T, useColors } from "../src/ui";
import { db } from "../src/auth";
import { login } from "../src/validation";
export default function Reset() {
  const [email, setEmail] = useState(""),
    [code, setCode] = useState(""),
    [password, setPassword] = useState(""),
    [message, notify] = useState(""),
    [stage, step] = useState(0),
    [busy, wait] = useState(false);
  const c = useColors(),
    r = useRouter();
  if (!db) return <Redirect href="/" />;
  const style = {
    color: c.ink,
    backgroundColor: c.card,
    padding: 16,
    borderRadius: 16,
  };
  async function submit() {
    if (!db) return;
    wait(true);
    try {
      if (!stage) {
        if (!login.shape.email.safeParse(email).success)
          return notify("Enter a valid email.");
        const { error } = await db.auth.resetPasswordForEmail(email.trim());
        if (error) throw error;
        step(1);
        notify("Check your inbox for a recovery code.");
      } else {
        if (password.length < 8)
          return notify("Use at least eight characters.");
        if (stage === 1) {
          const { error } = await db.auth.verifyOtp({
            type: "recovery",
            email: email.trim(),
            token: code.trim(),
          });
          if (error) throw error;
          step(2);
        }
        const { error } = await db.auth.updateUser({ password });
        if (error) throw error;
        r.replace("/");
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Try again when connected.");
    } finally {
      wait(false);
    }
  }
  return (
    <Page title="Reset password" back>
      <T>Email</T>
      <TextInput
        autoCapitalize="none"
        accessibilityLabel="Email"
        editable={!stage}
        style={style}
        value={email}
        onChangeText={setEmail}
      />
      {stage > 0 && (
        <>
          {stage === 1 && (
            <>
              <T>Recovery code</T>
              <TextInput
                accessibilityLabel="Recovery code"
                style={style}
                value={code}
                onChangeText={setCode}
              />
            </>
          )}
          <T>New password</T>
          <TextInput
            secureTextEntry
            accessibilityLabel="New password"
            style={style}
            value={password}
            onChangeText={setPassword}
          />
        </>
      )}
      {message && <T>{message}</T>}
      <Button
        label={stage ? "Save password" : "Send recovery code"}
        disabled={busy}
        onPress={submit}
      />
    </Page>
  );
}
