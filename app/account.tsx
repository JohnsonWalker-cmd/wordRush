import { EditProfile, Providers } from "../src/providers";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Redirect, useRouter } from "expo-router";
import { db, identity } from "../src/auth";
import { login, register } from "../src/validation";
import { CountryPicker } from "../src/country";
import { Button, Field, Page, T } from "../src/ui";
export default function Account() {
  const id = identity((s) => s.id),
    r = useRouter();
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
  const fields = [
    {
      name: "email",
      label: "Email",
      placeholder: "you@example.com",
      keyboardType: "email-address",
      autoComplete: "email",
    },
    {
      name: "password",
      label: "Password",
      secret: true,
      hint: signup ? "At least 8 characters" : undefined,
      autoComplete: signup ? "new-password" : "current-password",
    },
    {
      name: "confirm",
      label: "Confirm password",
      secret: true,
      autoComplete: "new-password",
    },
    {
      name: "username",
      label: "Username",
      hint: "3–20 letters, digits or underscores. Shown on the leaderboard.",
      autoComplete: "username-new",
    },
  ] as const;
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
      {id ? (
        <>
          {message && <T accessibilityLiveRegion="polite">{message}</T>}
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
          {fields.slice(0, signup ? 4 : 2).map(({ name, ...props }) => (
            <Controller
              key={name}
              name={name}
              control={control}
              render={({ field }) => (
                <Field
                  {...props}
                  value={field.value}
                  onChangeText={field.onChange}
                />
              )}
            />
          ))}
          {signup && (
            <Controller
              name="country"
              control={control}
              render={({ field }) => (
                <CountryPicker value={field.value} onChange={field.onChange} />
              )}
            />
          )}
          {message && <T accessibilityLiveRegion="polite">{message}</T>}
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
