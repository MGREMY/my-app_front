import * as z from 'zod';

const ZParamValue = z.union([z.string(), z.number(), z.boolean(), z.null()]);
const ZParams = z.record(z.string(), ZParamValue);

export type ValidationError = {
  pointer: string;
  code: string;
  params?: Record<string, string | number | boolean | undefined | null> | undefined;
  detail: string;
};

export const ZValidationError: z.ZodType<ValidationError> = z.object({
  pointer: z.string(),
  code: z.string(),
  params: ZParams.optional(),
  detail: z.string(),
});

export type ProblemResponse = {
  type: string;
  title: string;
  status: number;
  instance?: string | undefined;
  traceId?: string | undefined;
  code?: string | undefined;
  params?: Record<string, string | number | boolean | undefined | null> | undefined;
  errors?: ValidationError[] | undefined;
};

export const ZProblemResponse: z.ZodType<ProblemResponse> = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number(),
  instance: z.string().optional(),
  traceId: z.string().optional(),
  code: z.string().optional(),
  params: ZParams.optional(),
  errors: z.array(ZValidationError).optional(),
});
