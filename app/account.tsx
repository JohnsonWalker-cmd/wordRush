import { EditProfile, Providers } from "../src/providers";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { TextInput } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { db, identity } from "../src/auth";
import { login, register } from "../src/validation";
import { Button, Page, T, useColors } from "../src/ui";
export default function Account() {
  const id = identity((s) => s.id),
    r = useRouter(),
    c = useColors();
  const [signup, toggle] = useState(false),
    [message, notify] = useState(""),
    [confirm, ask] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
      confirm: "",
      username: "",
      country: "",
    },
  });
  if (!db) return <Redirect href="/" />;
  const submit = handleSubmit(async (values) => {
    if (!db) return;
    try {
      const data = (signup ? register : login).safeParse(values);
      if (!data.success) return notify(data.error.issues[0].message);
      const { email, password } = data.data;
      const res = signup
        ? await db.auth.signUp({
            email,
            password,
            options: {
              data: {
                username: values.username,
                country: values.country.toUpperCase(),
              },
            },
          })
        : await db.auth.signInWithPassword({ email, password });
      if (res.error)
        return notify(
          res.error.message.includes("Database")
            ? "Try another username or check the profile setup."
            : res.error.message,
        );
      if (res.data.session) r.replace("/");
      else notify("Check your email to confirm your account, then sign in.");
    } catch {
      notify("Connection failed. Please retry.");
    }
  });
  return (
    <Page title={id ? "Account" : signup ? "Create account" : "Sign in"} back>
      {!signup && !id && db && (
        <Button
          quiet
          label="Forgot password?"
          onPress={() => r.push("/reset")}
        />
      )}
      {id ? <EditProfile /> : <Providers />}
      {message && <T accessibilityLiveRegion="polite">{message}</T>}
      {id ? (
        <>
          <Button
            label="Sign out"
            onPress={async () => {
              const result = await db!.auth.signOut({ scope: "local" });
              if (result.error) notify(result.error.message);
              else r.replace("/");
            }}
          />
          <Button
            quiet
            label={confirm ? "Permanently delete my account" : "Delete account"}
            onPress={async () => {
              if (!confirm) return ask(true);
              const { error } = await db!.functions.invoke("play", {
                body: { kind: "delete" },
              });
              if (error) return notify("Could not delete account.");
              await db!.auth.signOut({ scope: "local" });
              r.replace("/");
            }}
          />
        </>
      ) : (
        <>
          {(["email", "password", "confirm", "username", "country"] as const)
            .slice(0, signup ? 5 : 2)
            .map((name) => (
              <Controller
                key={name}
                name={name}
                control={control}
                render={({ field }) => (
                  <TextInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry={name === "password" || name === "confirm"}
                    accessibilityLabel={name}
                    placeholder={
                      name === "country" ? "Country code (e.g. GB)" : name
                    }
                    placeholderTextColor={c.muted}
                    style={{
                      backgroundColor: c.card,
                      color: c.ink,
                      borderRadius: 15,
                      padding: 16,
                      fontSize: 17,
                    }}
                    value={field.value}
                    onChangeText={field.onChange}
                  />
                )}
              />
            ))}
          <Button
            label={signup ? "Register" : "Sign in"}
            disabled={isSubmitting}
            onPress={submit}
          />
          <Button
            quiet
            label={signup ? "Already registered? Sign in" : "Create an account"}
            onPress={() => {
              notify("");
              toggle(!signup);
            }}
          />
        </>
      )}
    </Page>
  );
}
