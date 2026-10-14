import { z } from 'zod';

export const hospitalJoinRequestSchema = z.object({
  hospitalId: z.string().min(1, 'Hospital is required'),
  roleName: z.string().min(1, 'Select some role to join hospital'),
  departmentId: z.string().optional().or(z.literal(null)),
  consulationFee: z.number().optional().or(z.literal(0.0)),
  labId: z.string().optional().or(z.literal(null)),
  pharmacyId: z.string().optional().or(z.literal(null)),
  
  additionalInfo: z.object({
    yoe: z.number().min(0, "Years of experience can't be less than 0").optional(),
    qualification: z.string().optional(),
    expertise: z.string().optional(),
    morningShiftFrom: z.string().optional(),
    morningShiftTo: z.string().optional(),
    eveningShiftFrom: z.string().optional(),
    eveningShiftTo: z.string().optional(),
  }).optional().or(z.literal(null)),
})
.superRefine((data, ctx) => {
  if (data.roleName === 'ROLE_DOCTOR') {
    if (!data.departmentId || data.departmentId.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Department name is required for doctors.',
        path: ['departmentId'],
      });
    }

    if (data.consulationFee === undefined || data.consulationFee === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Consultation fee is required for the selected department.',
        path: ['consulationFee'],
      });
    }

    const info = data.additionalInfo;
    if (!info || !info.qualification || !info.expertise || !info.morningShiftFrom || !info.morningShiftTo || !info.eveningShiftFrom || !info.eveningShiftTo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Kindly complete details for your profile',
        path: ['additionalInfo'],
      });
    }
  } 
  
  else if (data.roleName === 'ROLE_LAB_STAFF') {
    if (!data.labId || data.labId.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Laboratory name is required for lab staff.',
        path: ['labId'],
      });
    }
  } 
  
  else if (data.roleName === 'ROLE_PHARMACY_MANAGER' || data.roleName === 'ROLE_PHARMACY_STAFF') {
    if (!data.pharmacyId || data.pharmacyId.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Pharmacy name is required for pharmacy staff.',
        path: ['pharmacyId'],
      });
    }
  }
});



export const createDeptSchema = z.object({
  name: z.string().min(1, 'Department Name is required'),
});

export const createLabSchema = z.object({
  name: z.string().min(1, 'Laboratory Name is required'),
});

export const addLabTestSchema = z.object({
  name: z.string().min(1, 'Test Name is required'),
  description: z.string().min(10, 'Test description must be at least 10 characters'),
  price: z.number().min(1, 'Price is required'),
});

export const bookAppointmentSchema = z.object({
  hospitalId: z.string().min(1, 'Hospital is required'),
  doctorDetailId: z.string().min(1, 'Doctor is required'),
  patientEmail: z.string().min(1, 'Patient Email is required'),
  departmentId: z.string().min(1, 'Department selection is required'),
  description: z.string().optional().or(z.literal(null)),
  appointmentDate: z.string().min(1, "Appointment date is required").refine(
    (value) => !isNaN(Date.parse(value)), "Enter a valid date"
  ).refine(
    (value) => new Date(value) >= new Date(), "Appointment date can't be in past"
  ),
  timeSlot: z.string().optional().or(z.literal(null))
})
