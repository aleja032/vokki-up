import { z } from 'zod';
import { authValidationMessages } from './validation-messages';

export const emailSchema = z
  .string()
  .trim()
  .min(1, authValidationMessages.emailRequired)
  .pipe(z.email(authValidationMessages.emailInvalid));
