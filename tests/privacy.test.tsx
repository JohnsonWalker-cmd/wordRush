import { Linking } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import Privacy from "../app/privacy";
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
jest.mock("expo-router", () => ({ useRouter: () => ({}) }));
test("the contact address opens an email", () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
  const view = render(<Privacy />);
  fireEvent.press(view.getByText("sakajohnson1@gmail.com"));
  expect(open).toHaveBeenCalledWith("mailto:sakajohnson1@gmail.com");
});
