import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import Home from "../app/(tabs)/index";
import { arrival } from "../src/arrival";
import { identity } from "../src/auth";
import { session } from "../src/game/store";
import { usePrefs } from "../src/ui";
const mockInvoke = jest.fn(),
  mockPush = jest.fn(),
  mockSetParams = jest.fn();
let mockProfile: { best: number; xp: number; country_code: string } | undefined;
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush, setParams: mockSetParams }),
  useFocusEffect: (effect: () => () => void) =>
    jest.requireActual("react").useEffect(effect, [effect]),
}));
jest.mock("../src/ranking", () => ({ Board: () => null }));
jest.mock("../src/auth", () => ({
  db: { functions: { invoke: (...args: unknown[]) => mockInvoke(...args) } },
  identity: jest.requireActual("zustand").create(() => ({ id: "" })),
  useProfile: () => ({ data: mockProfile }),
  mobileQuery: { invalidateQueries: jest.fn() },
}));
beforeEach(async () => {
  jest.clearAllMocks();
  mockProfile = undefined;
  await act(async () => {
    usePrefs.setState({ intro: true });
    identity.setState({ id: "" });
    arrival.setState({ outcome: "" });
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
test.each(["success", "failure"])(
  "a late ranked %s leaves a newer unranked game alone",
  async (outcome) => {
    identity.setState({ id: "me" });
    let settle = () => {};
    mockInvoke.mockReturnValue(
      new Promise((resolve, reject) => {
        settle = () =>
          outcome === "success"
            ? resolve({
                data: { game: { done: false }, id: "old", server: Date.now() },
              })
            : reject(new Error("offline"));
      }),
    );
    const view = render(<Home />);
    fireEvent.press(view.getByText("Play Ranked Classic"));
    fireEvent.press(view.getByText("Play unranked"));
    const { game } = session.getState();
    await act(async () => settle());
    expect(session.getState()).toMatchObject({
      ranked: false,
      busy: false,
      error: "",
    });
    expect(session.getState().game).toBe(game);
    expect(mockPush).toHaveBeenCalledTimes(1);
  },
);
test("only the latest failed start shows an error", async () => {
  identity.setState({ id: "me" });
  mockInvoke.mockRejectedValue(new Error("offline"));
  const view = render(<Home />);
  for (const label of ["Play Ranked Classic", "Play or resume Daily"])
    await act(async () => {
      fireEvent.press(view.getByText(label));
    });
  expect(view.getAllByText(/Connection interrupted/)).toHaveLength(1);
});
test("best score is a dash until the profile arrives", () => {
  identity.setState({ id: "me" });
  const view = render(<Home />);
  expect(view.getByText("Best –")).toBeTruthy();
  mockProfile = { best: 0, xp: 0, country_code: "GH" };
  view.rerender(<Home />);
  expect(view.getByText("Best 0")).toBeTruthy();
});
test("a confirmed email leads to sign in, or welcomes a signed-in player", async () => {
  // A link opened in a new browser has not seen the introduction.
  usePrefs.setState({ intro: false });
  arrival.setState({ outcome: "confirmed" });
  const view = render(<Home />);
  await waitFor(() =>
    expect(mockSetParams).toHaveBeenCalledWith({ code: undefined }),
  );
  fireEvent.press(view.getByText("Sign in"));
  expect(mockPush).toHaveBeenCalledWith("/account");
  await act(async () => {
    identity.setState({ id: "me" });
  });
  expect(view.queryByText("Email confirmed")).toBeNull();
  await act(async () => {
    arrival.setState({ outcome: "signedIn" });
  });
  fireEvent.press(view.getByText("Got it"));
  expect(view.queryByText(/signed in!/)).toBeNull();
});
