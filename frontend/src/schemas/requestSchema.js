import { z } from 'zod';

export const hospitalJoinRequestSchema = z.object({
  hospitalId: z.string().min(1, 'Hospital is required'),
  roleName: z.string().min(1, 'Select some role to join hospital'),
  departmentName: z.string().optional().or(z.literal(null)),
  consulationFee: z.number().optional().or(z.literal(0.0)),
  labName: z.string().optional().or(z.literal(null)),
  pharmacyName: z.string().optional().or(z.literal(null)),
})
  .superRefine((data, ctx) => {
    // If the role is DOCTOR, both department and consultation fee are required
    if (data.roleName === 'ROLE_DOCTOR') {
      // Check departmentName
      if (!data.departmentName || data.departmentName.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Department name is required for doctors.',
          path: ['departmentName'],
        });
      }

      // Check consulationFee
      if (data.consulationFee === undefined || data.consulationFee === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Consultation fee is required for the selected department.',
          path: ['consulationFee'],
        });
      }
    }
    else if (data.roleName === 'ROLE_PHARMACY_MANAGER' || data.roleName === 'ROLE_PHARMACY_STAFF') {
      // Check pharmacyName
      if (!data.pharmacyName || data.pharmacyName.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Pharmacy name is required for pharmacy staff.',
          path: ['pharmacyName'],
        });
      }
    }
    else if (data.roleName === 'ROLE_LAB_STAFF') {
      // Check labName
      if (!data.labName || data.labName.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Labortaory name is required for lab staff.',
          path: ['labName'],
        });
      }
    }
  });

export const createDeptSchema = z.object({
  name: z.string().min(1, 'Department Name is required'),
})
