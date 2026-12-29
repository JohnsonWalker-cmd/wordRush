import { act, fireEvent, render } from "@testing-library/react-native";
import Home from "../app/(tabs)/index";
import { identity } from "../src/auth";
import { session } from "../src/game/store";
import { usePrefs } from "../src/ui";
const mockInvoke = jest.fn(),
  mockPush = jest.fn();
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush }),
}));
jest.mock("../src/ranking", () => ({ Board: () => null, flag: () => "" }));
jest.mock("../src/auth", () => ({
  db: { functions: { invoke: (...args: unknown[]) => mockInvoke(...args) } },
  identity: jest.requireActual("zustand").create(() => ({ id: "" })),
  useProfile: () => ({ data: undefined }),
  mobileQuery: { invalidateQueries: jest.fn() },
}));
beforeEach(async () => {
  jest.clearAllMocks();
  await act(async () => {
    usePrefs.setState({ intro: true });
    identity.setState({ id: "" });
    session.setState({ busy: false, error: "" });
  });
});
test("guests play locally and are invited to sign in", () => {
  const view = render(<Home />);
  expect(view.queryByText("Play Ranked Classic")).toBeNull();
  fireEvent.press(view.getByText("Sign in to compete"));
  expect(mockPush).toHaveBeenCalledWith("/account");
  fireEvent.press(view.getByText("Play Classic"));
  expect(mockPush).toHaveBeenCalledWith("/game");
  expect(mockInvoke).not.toHaveBeenCalled();
});
test.each([
  ["Play Ranked Classic", "Classic"],
  ["Play or resume Daily", "Daily"],
])("%s starts a ranked %s game", async (label, mode) => {
  identity.setState({ id: "me" });
  mockInvoke.mockResolvedValue({
    data: { game: { done: false }, id: "game", server: Date.now() },
  });
  const view = render(<Home />);
  await act(async () => {
    fireEvent.press(view.getByText(label));
  });
  expect(mockInvoke.mock.calls[0][1].body).toMatchObject({
    mode,
    kind: "start",
  });
  expect(mockPush).toHaveBeenCalledWith("/game");
});
test("a failed ranked start shows one error and stays on Home", async () => {
  identity.setState({ id: "me" });
  mockInvoke.mockRejectedValue(new Error("offline"));
  const view = render(<Home />);
  await act(async () => {
    fireEvent.press(view.getByText("Play Ranked Classic"));
  });
  expect(view.getAllByText(/Connection interrupted/)).toHaveLength(1);
  expect(mockPush).not.toHaveBeenCalled();
});
