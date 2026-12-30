import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import { Button } from "../src/ui";
import { Keyboard } from "../src/game/keyboard";
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
// NativeWind skips this registration under Jest. On devices it wraps Pressable
// and silently drops styles passed as functions.
beforeAll(() => {
  jest.requireActual("react-native-css-interop/dist/runtime/components");
});
test("buttons keep their background and height on devices", () => {
  const view = render(<Button label="Go" onPress={() => {}} />);
  const style = StyleSheet.flatten(view.getByRole("button").props.style);
  expect(style.backgroundColor).toBeTruthy();
  expect(style.minHeight).toBeGreaterThanOrEqual(48);
});
test("keyboard keys keep a full-size touch area on devices", () => {
  const view = render(
    <Keyboard mask="B__K" submit={() => {}} disabled={false} />,
  );
  for (const name of ["Q", "A", "Z", "Backspace", "Submit"]) {
    const style = StyleSheet.flatten(view.getByLabelText(name).props.style);
    expect(style.height).toBeGreaterThanOrEqual(48);
    expect(style.flex).toBeGreaterThanOrEqual(1);
  }
});
