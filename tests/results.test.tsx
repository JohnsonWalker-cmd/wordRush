import { act, fireEvent, render } from "@testing-library/react-native";
import Results from "../app/results";
import { identity } from "../src/auth";
import { historyStore, session } from "../src/game/store";
import type { Game } from "../supabase/functions/_shared/engine";
const mockInvoke = jest.fn(),
  mockReplace = jest.fn(),
  mockRedirect = jest.fn();
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: mockReplace }),
  useFocusEffect: (effect: () => () => void) =>
    jest.requireActual("react").useEffect(effect, [effect]),
  Redirect: () => {
    mockRedirect();
    return null;
  },
}));
jest.mock("../src/auth", () => ({
  db: { functions: { invoke: (...args: unknown[]) => mockInvoke(...args) } },
  identity: jest.requireActual("zustand").create(() => ({ id: "me" })),
  mobileQuery: { invalidateQueries: jest.fn() },
}));
function show(mode: string, ranked: boolean, id = "me") {
  const game = {
    mode,
    score: 25,
    done: true,
    answers: [
      {
        p: {
          word: "BOOK",
          mask: "B__K",
          definition: "Pages to read",
          example: "Read a book.",
          level: "Easy",
        },
        input: "BOOK",
        result: "Correct",
        points: 25,
      },
    ],
  } as unknown as Game;
  identity.setState({ id });
  historyStore.setState({ runs: [], saved: [] });
  session.setState({ game, ranked, busy: false, error: "" });
  return render(<Results />);
}
beforeEach(() => jest.clearAllMocks());
test("practice offers another round without a leaderboard", () => {
  const view = show("Practice", false);
  expect(view.queryByText(/leaderboard/i)).toBeNull();
  fireEvent.press(view.getByText("Practice again"));
  expect(mockReplace).toHaveBeenCalledWith("/practice");
});
test("ranked Classic starts another ranked game", async () => {
  mockInvoke.mockResolvedValue({
    data: { game: { done: false }, id: "next", server: Date.now() },
  });
  const view = show("Classic", true);
  expect(view.getByText("Leaderboard")).toBeTruthy();
  await act(async () => {
    fireEvent.press(view.getByText("Play ranked again"));
  });
  expect(mockInvoke.mock.calls[0][1].body).toMatchObject({
    mode: "Classic",
    kind: "start",
  });
  expect(mockReplace.mock.calls).toEqual([["/game"]]);
  expect(mockRedirect).not.toHaveBeenCalled();
});
test("guests play Classic again locally", () => {
  const view = show("Classic", false, "");
  fireEvent.press(view.getByText("Play again"));
  expect(mockInvoke).not.toHaveBeenCalled();
  expect(mockReplace).toHaveBeenCalledWith("/game");
});
test("Daily leads to the leaderboard", () => {
  const view = show("Daily", true);
  expect(view.getByText("Replay unranked")).toBeTruthy();
  fireEvent.press(view.getByText("See leaderboard"));
  expect(mockReplace).toHaveBeenCalledWith("/ranks");
});
test("words can be saved and removed", () => {
  const view = show("Practice", false);
  fireEvent.press(view.getByLabelText("Save BOOK to My Words"));
  expect(historyStore.getState().saved).toHaveLength(1);
  fireEvent.press(view.getByLabelText("Remove BOOK from My Words"));
  expect(historyStore.getState().saved).toHaveLength(0);
});
test("leaving Results cancels a pending ranked start", async () => {
  let settle = (_: unknown) => {};
  mockInvoke.mockReturnValue(new Promise((resolve) => (settle = resolve)));
  const view = show("Classic", true);
  fireEvent.press(view.getByText("Play ranked again"));
  expect(session.getState().busy).toBe(true);
  view.unmount();
  expect(session.getState().busy).toBe(false);
  await act(async () =>
    settle({ data: { game: { done: false }, id: "late", server: Date.now() } }),
  );
  expect(mockReplace).not.toHaveBeenCalled();
  expect(session.getState().id).not.toBe("late");
});
