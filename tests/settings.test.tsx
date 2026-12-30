import { act, fireEvent, render } from "@testing-library/react-native";
import Settings from "../app/settings";
import { identity } from "../src/auth";
import { usePrefs } from "../src/ui";
const mockPush = jest.fn(),
  mockReplace = jest.fn();
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));
jest.mock("../src/auth", () => {
  const identity = jest
    .requireActual("zustand")
    .create(() => ({ id: "" as string }));
  return {
    db: {},
    identity,
    useProfile: () => ({
      data: identity.getState().id
        ? { username: "walky", country_code: "GH" }
        : undefined,
    }),
  };
});
beforeEach(async () => {
  jest.clearAllMocks();
  await act(async () => {
    identity.setState({ id: "" });
    usePrefs.setState({
      theme: "System",
      motion: true,
      sound: true,
      haptic: true,
      intro: true,
    });
  });
});
test("theme picker marks and saves the choice", () => {
  const view = render(<Settings />);
  expect(view.getByRole("radio", { name: "System" })).toBeChecked();
  fireEvent.press(view.getByRole("radio", { name: "Dark" }));
  expect(usePrefs.getState().theme).toBe("Dark");
  expect(view.getByRole("radio", { name: "Dark" })).toBeChecked();
});
test.each([
  ["Animations", "motion"],
  ["Sound effects", "sound"],
  ["Vibration", "haptic"],
] as const)("%s switches on and off", (name, key) => {
  const view = render(<Settings />);
  const row = () => view.getByRole("switch", { name });
  expect(row()).toBeChecked();
  fireEvent.press(row());
  expect(usePrefs.getState()[key]).toBe(false);
  expect(row()).not.toBeChecked();
  fireEvent.press(row());
  expect(usePrefs.getState()[key]).toBe(true);
});
test("account row fits guests and signed-in players", () => {
  const view = render(<Settings />);
  fireEvent.press(view.getByText("Sign in or register"));
  expect(mockPush).toHaveBeenCalledWith("/account");
  act(() => identity.setState({ id: "me" }));
  expect(view.getByText("🇬🇭 walky")).toBeTruthy();
});
test("help opens the introduction and expands scoring", () => {
  const view = render(<Settings />);
  expect(view.queryByText("10, 25, 50 points")).toBeNull();
  fireEvent.press(view.getByText("Scoring"));
  expect(view.getByText("10, 25, 50 points")).toBeTruthy();
  fireEvent.press(view.getByText("How to play"));
  expect(usePrefs.getState().intro).toBe(false);
  expect(mockReplace).toHaveBeenCalledWith("/");
});
