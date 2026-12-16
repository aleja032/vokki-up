import { z } from 'zod';
import { authValidationMessages } from './validation-messages';

export const passwordSchema = z
  .string()
  .min(1, authValidationMessages.passwordRequired)
  .min(8, authValidationMessages.passwordTooShort);
