import { z } from 'zod';

export const hospitalJoinRequestSchema = z
  .object({
    hospitalId: z.string().min(1, "Hospital is required"),
    roleName: z.string().min(1, "Select some role to join hospital"),
    departmentName: z.string().optional().or(z.literal(null)),
    consulationFee: z.number().optional().or(z.literal(null)),
    labName: z.string().optional().or(z.literal(null)),
    pharmacyName: z.string().optional().or(z.literal(null)),
  })
  .superRefine((data, ctx) => {
    if (data.departmentName && data.departmentName.trim() !== "") {
      if (data.consulationFee === undefined || data.consulationFee === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Consultation fee is required for the selected department",
          path: ["consulationFee"],
        });
      }
    }
  });
