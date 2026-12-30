import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { fireEvent, render } from "@testing-library/react-native";
import { TabBar } from "../src/tabbar";
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
function setup(defaultPrevented = false) {
  const navigate = jest.fn(),
    emit = jest.fn(() => ({ defaultPrevented }));
  const props = {
    state: {
      index: 0,
      routes: [
        { key: "a", name: "index" },
        { key: "b", name: "ranks" },
      ],
    },
    descriptors: {
      a: { options: { title: "Home" } },
      b: { options: { title: "Leaderboard" } },
    },
    navigation: { navigate, emit },
  } as unknown as BottomTabBarProps;
  return { view: render(<TabBar {...props} />), navigate, emit };
}
test("the current tab is announced and does not navigate again", () => {
  const { view, navigate, emit } = setup();
  const home = view.getByRole("tab", { name: "Home", selected: true });
  fireEvent.press(home);
  expect(emit).toHaveBeenCalled();
  expect(navigate).not.toHaveBeenCalled();
});
test("another tab opens its screen", () => {
  const { view, navigate } = setup();
  fireEvent.press(view.getByRole("tab", { name: "Leaderboard" }));
  expect(navigate).toHaveBeenCalledWith("ranks", undefined);
});
test("a screen can block the tab press", () => {
  const { view, navigate } = setup(true);
  fireEvent.press(view.getByRole("tab", { name: "Leaderboard" }));
  expect(navigate).not.toHaveBeenCalled();
});
