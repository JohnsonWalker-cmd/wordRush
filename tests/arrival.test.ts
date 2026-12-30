import { arrival, arrive } from "../src/arrival";
const exchange = jest.fn(),
  clean = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  arrival.setState({ outcome: "" });
});
test("a normal visit changes nothing", async () => {
  await arrive("https://site.test/settings", exchange, clean);
  expect(exchange).not.toHaveBeenCalled();
  expect(clean).not.toHaveBeenCalled();
  expect(arrival.getState().outcome).toBe("");
});
test("a confirmation link signs in and removes the code", async () => {
  exchange.mockResolvedValue({ error: null });
  await arrive("https://site.test/?code=abc", exchange, clean);
  expect(exchange).toHaveBeenCalledWith("abc");
  expect(clean).toHaveBeenCalledWith("/");
  expect(arrival.getState().outcome).toBe("signedIn");
});
test("a link opened in another browser asks for sign in", async () => {
  exchange.mockResolvedValue({ error: new Error("no verifier") });
  await arrive("https://site.test/?code=abc", exchange, clean);
  expect(arrival.getState().outcome).toBe("confirmed");
  exchange.mockRejectedValue(new Error("offline"));
  await arrive("https://site.test/?code=abc", exchange, clean);
  expect(arrival.getState().outcome).toBe("confirmed");
});
test("an expired link is explained", async () => {
  await arrive(
    "https://site.test/#error=access_denied&error_code=otp_expired",
    exchange,
    clean,
  );
  expect(exchange).not.toHaveBeenCalled();
  expect(clean).toHaveBeenCalledWith("/");
  expect(arrival.getState().outcome).toBe("expired");
});
