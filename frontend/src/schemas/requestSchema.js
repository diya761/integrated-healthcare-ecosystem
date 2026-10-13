import { z } from 'zod';

export const hospitalJoinRequestSchema = z.object({
  hospitalId: z.string().min(1, 'Hospital is required'),
  roleName: z.string().min(1, 'Select some role to join hospital'),
  departmentName: z.string().optional().or(z.literal(null)),
  consulationFee: z.number().optional().or(z.literal(0.0)),
  labName: z.string().optional().or(z.literal(null)),
  pharmacyName: z.string().optional().or(z.literal(null)),
  additionalInfo: z.object({
    yoe: z.number().min(0, "Years of experience can't be less than 0"),
    qualification: z.string().min(1, 'Qualifications are required'),
    expertise: z.string().min(1, 'Expertise areas are required'),
    morningShiftFrom: z.string().min(1, 'Morning shift start time is required'),
    morningShiftTo: z.string().min(1, 'Morning shift end time is required'),
    eveningShiftFrom: z.string().min(1, 'Evening shift start time is required'),
    eveningShiftTo: z.string().min(1, 'Evening shift end time is required'),
  }).optional().or(z.literal(null))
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

    // Check if additional info is missing entirely
    if (!data.additionalInfo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Kindly complete details for your profile',
        path: ['additionalInfo'],
      });
    }
  } 
  else if (data.roleName === 'ROLE_PHARMACY_MANAGER' || data.roleName === 'ROLE_PHARMACY_STAFF') {
    if (!data.pharmacyName || data.pharmacyName.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Pharmacy name is required for pharmacy staff.',
        path: ['pharmacyName'],
      });
    }
  } 
  else if (data.roleName === 'ROLE_LAB_STAFF') {
    if (!data.labName || data.labName.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Laboratory name is required for lab staff.',
        path: ['labName'],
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
