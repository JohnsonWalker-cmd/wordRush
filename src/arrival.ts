import { create } from "zustand";
type Outcome = "" | "signedIn" | "confirmed" | "expired";
// What happened when the player arrived from an emailed link.
export const arrival = create(() => ({ outcome: "" as Outcome }));
export async function arrive(
  href: string,
  exchange: (code: string) => Promise<{ error: unknown }>,
  clean: (path: string) => void,
) {
  const url = new URL(href),
    code = url.searchParams.get("code"),
    failed =
      url.searchParams.has("error") ||
      new URLSearchParams(url.hash.slice(1)).has("error");
  if (!code && !failed) return;
  // Codes work once, so keep them out of history and refreshes.
  clean(url.pathname);
  if (!code) return arrival.setState({ outcome: "expired" });
  // A code means the email is confirmed. Signing in also needs the browser
  // that registered, so a link opened elsewhere still has to sign in.
  const signedIn = await exchange(code).then(
    ({ error }) => !error,
    () => false,
  );
  arrival.setState({ outcome: signedIn ? "signedIn" : "confirmed" });
}
