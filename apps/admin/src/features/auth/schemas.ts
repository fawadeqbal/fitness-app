import { z } from 'zod';

export const OTP_LENGTH = 6;

/** One Zod schema per form. Messages are i18n keys, translated by the screen. */
export const emailFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: 'signIn.invalidEmail' })),
});

export const codeFormSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), { error: 'signIn.invalidCode' }),
});

export type EmailForm = z.infer<typeof emailFormSchema>;
export type CodeForm = z.infer<typeof codeFormSchema>;
