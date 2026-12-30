import { Platform, Share } from "react-native";
import { shareResult } from "../src/share";
const write = jest.fn();
function browser(share?: () => Promise<void>) {
  jest.replaceProperty(Platform, "OS", "web" as typeof Platform.OS);
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { share, clipboard: { writeText: write } },
  });
  Object.defineProperty(globalThis.window, "location", {
    configurable: true,
    value: { origin: "https://play.example" },
  });
}
afterEach(() => {
  jest.restoreAllMocks();
  write.mockReset();
});
test("phones open the native share menu", async () => {
  const share = jest
    .spyOn(Share, "share")
    .mockResolvedValue({ action: "sharedAction" });
  expect(await shareResult("25 points")).toBe("shared");
  expect(share).toHaveBeenCalledWith({ message: "25 points" });
});
test("browsers without a share menu copy the result and link", async () => {
  browser();
  expect(await shareResult("25 points")).toBe("copied");
  expect(write).toHaveBeenCalledWith("25 points\nhttps://play.example");
});
test("closing the browser share menu does not copy anything", async () => {
  browser(() =>
    Promise.reject(Object.assign(new Error(), { name: "AbortError" })),
  );
  expect(await shareResult("25 points")).toBe("cancelled");
  expect(write).not.toHaveBeenCalled();
});
test("blocked clipboard is reported", async () => {
  browser();
  write.mockRejectedValue(new Error("denied"));
  expect(await shareResult("25 points")).toBe("failed");
});
