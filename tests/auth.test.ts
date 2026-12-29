import { register, login } from "../src/validation";
test("registration validates username, email, password, confirmation and country", () => {
  const account = {
    username: "Test_1",
    email: "user@example.org",
    password: "example1",
    confirm: "example1",
    country: "ng",
  };
  expect(register.parse(account).country).toBe("NG");
  for (const invalid of [
    { username: "ab" },
    { username: "bad!" },
    { confirm: "no" },
    { country: "123" },
    { email: "bad" },
  ])
    expect(register.safeParse({ ...account, ...invalid }).success).toBe(false);
  expect(login.safeParse({ ...account, password: "short" }).success).toBe(
    false,
  );
});
