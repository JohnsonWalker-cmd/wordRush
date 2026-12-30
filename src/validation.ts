import { z } from "zod";
export const login = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters for your password"),
});
export const register = login
  .extend({
    username: z
      .string()
      .regex(/^[a-zA-Z0-9_]{3,20}$/, "Use 3–20 letters, digits or underscores"),
    country: z
      .string()
      .toUpperCase()
      .regex(/^[A-Z]{2}$/, "Choose your country"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, "Passwords must match");
