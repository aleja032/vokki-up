import { z } from 'zod';
import { emailSchema } from './email.schema';
import { passwordSchema } from './password.schema';
import { authValidationMessages } from './validation-messages';

const registerFields = z.object({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z
    .string()
    .min(1, authValidationMessages.confirmPasswordRequired)
});

export const registerSchema = registerFields.refine(
  ({ password, confirmPassword }) => password === confirmPassword,
  {
    path: ['confirmPassword'],
    message: authValidationMessages.passwordMismatch,
    // By default zod skips refinements while any field is invalid; compare as
    // soon as both password fields have a value, whatever the email holds.
    when: ({ value }) =>
      registerFields.pick({ confirmPassword: true }).safeParse(value).success
  }
);

export type RegisterInput = z.infer<typeof registerSchema>;
