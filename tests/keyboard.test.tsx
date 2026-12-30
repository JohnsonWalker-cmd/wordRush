import { fireEvent, render } from "@testing-library/react-native";
import { Keyboard } from "../src/game/keyboard";
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
test("edit blanks, backspace, repeat letters and submit only complete input", () => {
  const submit = jest.fn();
  const view = render(
    <Keyboard mask="B__K" submit={submit} disabled={false} />,
  );
  const press = (name: string) => fireEvent.press(view.getByLabelText(name));
  press("Tile 1 B locked");
  press("A");
  press("Submit");
  expect(submit).not.toHaveBeenCalled();
  press("Backspace");
  press("O");
  press("A");
  press("Tile 3 A editable");
  press("O");
  press("Submit");
  expect(submit).toHaveBeenCalledWith("BOOK");
});
