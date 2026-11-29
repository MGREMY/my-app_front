import * as z from 'zod';

export const ZUserResponse = z.object({
  id: z.guid(),
  createdAtUtc: z.coerce.date(),
  userName: z.string(),
  email: z.string(),
});

export type UserResponse = z.infer<typeof ZUserResponse>;
