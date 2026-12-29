import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Board } from "../src/ranking";
const mockRpc = jest.fn();
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);
jest.mock("expo-router", () => ({ useRouter: () => ({}) }));
jest.mock("../src/auth", () => ({
  db: {
    rpc: (...args: unknown[]) => {
      mockRpc(...args);
      return {
        throwOnError: async () => ({
          data: [
            {
              position: 2,
              username: "Me",
              country_code: "NG",
              points: 50,
              mine: true,
            },
            {
              position: 1,
              username: "Ace",
              country_code: "GB",
              points: 90,
              mine: false,
            },
          ],
        }),
      };
    },
  },
  identity: jest.requireActual("zustand").create(() => ({ id: "me" })),
}));
test("tabs and country filter request matching scores", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity } },
  });
  const view = render(
    <QueryClientProvider client={client}>
      <Board />
    </QueryClientProvider>,
  );
  await view.findByText(/Me \(you\)/);
  expect(view.queryByText(/Ace \(you\)/)).toBeNull();
  fireEvent.press(view.getByText("Weekly"));
  await waitFor(() =>
    expect(mockRpc).toHaveBeenLastCalledWith("standings", {
      period: "Weekly",
      country: "",
      needle: "",
    }),
  );
  fireEvent.press(view.getByLabelText("Country: All countries"));
  fireEvent.press(view.getByLabelText("Albania"));
  await waitFor(() =>
    expect(mockRpc).toHaveBeenLastCalledWith("standings", {
      period: "Weekly",
      country: "AL",
      needle: "",
    }),
  );
  await view.findByText(/Me \(you\)/);
  client.clear();
});
