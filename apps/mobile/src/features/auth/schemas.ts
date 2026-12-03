import { z } from 'zod';

export const OTP_LENGTH = 6;

/** One Zod schema per form (rulebook). Messages are i18n keys, translated by the screen. */
export const emailFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: 'auth.errors.invalidEmail' })),
});

export const codeFormSchema = z.object({
  code: z.string().regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), { error: 'auth.errors.invalidCode' }),
});

export type EmailForm = z.infer<typeof emailFormSchema>;
export type CodeForm = z.infer<typeof codeFormSchema>;
