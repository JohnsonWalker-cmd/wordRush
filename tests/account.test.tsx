import { act, fireEvent, render } from "@testing-library/react-native";
import Account from "../app/account";
import { CountryPicker } from "../src/country";
import { identity } from "../src/auth";
import { countries, findCountries, flag } from "../src/countries";
const mockSignUp = jest.fn(),
  mockInvoke = jest.fn();
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  Redirect: () => null,
}));
jest.mock("../src/auth", () => ({
  db: {
    auth: {
      signUp: (...args: unknown[]) => mockSignUp(...args),
      signOut: async () => ({ error: null }),
    },
    functions: { invoke: (...args: unknown[]) => mockInvoke(...args) },
  },
  identity: jest.requireActual("zustand").create(() => ({ id: "" })),
  useProfile: () => ({ data: undefined }),
  mobileQuery: { invalidateQueries: jest.fn() },
}));
test("country list is complete, unique and searchable", () => {
  expect(countries).toHaveLength(250);
  expect(new Set(countries.map((x) => x.code)).size).toBe(250);
  expect(countries.every((x) => /^[A-Z]{2}$/.test(x.code))).toBe(true);
  expect(findCountries("cote d")[0].code).toBe("CI");
  expect(findCountries("gb")[0].code).toBe("GB");
  expect(findCountries("nowhere")).toEqual([]);
  expect(flag("NG")).toBe("🇳🇬");
});
test("sign up with labelled fields, visible password and chosen country", async () => {
  mockSignUp.mockResolvedValue({ data: { session: null }, error: null });
  const view = render(<Account />);
  fireEvent.press(view.getByText("Create an account"));
  const password = () => view.getByLabelText("Password");
  expect(password().props.secureTextEntry).toBe(true);
  fireEvent.press(view.getByLabelText("Show password"));
  expect(password().props.secureTextEntry).toBe(false);
  fireEvent.changeText(view.getByLabelText("Email"), "user@example.org");
  fireEvent.changeText(password(), "example1");
  fireEvent.changeText(view.getByLabelText("Confirm password"), "example1");
  fireEvent.changeText(view.getByLabelText("Username"), "Test_1");
  await act(async () => {
    fireEvent.press(view.getByText("Register"));
  });
  expect(mockSignUp).not.toHaveBeenCalled();
  fireEvent.press(view.getByLabelText("Country: not selected"));
  fireEvent.changeText(view.getByLabelText("Search countries"), "nigeria");
  fireEvent.press(view.getByLabelText("Nigeria"));
  await act(async () => {
    fireEvent.press(view.getByText("Register"));
  });
  expect(mockSignUp).toHaveBeenCalledWith({
    email: "user@example.org",
    password: "example1",
    options: { data: { username: "Test_1", country: "NG" } },
  });
  expect(view.getByText(/Check your email/)).toBeTruthy();
});
test("deleting an account needs confirmation and can be cancelled", async () => {
  mockInvoke.mockResolvedValue({ error: null });
  identity.setState({ id: "me" });
  const view = render(<Account />);
  fireEvent.press(view.getByText("Delete account"));
  fireEvent.press(view.getByText("Cancel"));
  expect(view.queryByText("Permanently delete my account")).toBeNull();
  expect(mockInvoke).not.toHaveBeenCalled();
  fireEvent.press(view.getByText("Delete account"));
  await act(async () => {
    fireEvent.press(view.getByText("Permanently delete my account"));
  });
  expect(mockInvoke).toHaveBeenCalledWith("play", { body: { kind: "delete" } });
});
test("saved codes outside the list stay visible", () => {
  const view = render(<CountryPicker value="UK" onChange={() => {}} />);
  expect(view.getByLabelText("Country: UK")).toBeTruthy();
  view.rerender(<CountryPicker value="ZZ" onChange={() => {}} />);
  expect(view.getByLabelText("Country: not selected")).toBeTruthy();
});
