import { Platform, Share } from "react-native";
export type Shared = "shared" | "copied" | "cancelled" | "failed";
export async function shareResult(message: string): Promise<Shared> {
  if (Platform.OS !== "web") {
    try {
      await Share.share({ message });
      return "shared";
    } catch {
      return "failed";
    }
  }
  const text = `${message}\n${window.location.origin}`;
  if (typeof navigator.share === "function")
    try {
      await navigator.share({ text });
      return "shared";
    } catch (error) {
      if ((error as Error)?.name === "AbortError") return "cancelled";
    }
  // Many desktop browsers have no share menu, so copy the result instead.
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
