
import { z } from "zod";

export const credentialsSchema = z.object({
  username: z.string().min(1, "نام کاربری الزامی است"),
  password: z.string().min(1, "رمز عبور الزامی است"),
});

export type CredentialsInput = z.infer<typeof credentialsSchema>;
