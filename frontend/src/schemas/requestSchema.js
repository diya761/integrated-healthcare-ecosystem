import { z } from 'zod';
import { emailSchema } from './authSchema';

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
      if (!info || !info.qualification || !info.yoe || !info.expertise || !info.morningShiftFrom || !info.morningShiftTo || !info.eveningShiftFrom || !info.eveningShiftTo) {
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

      const info = data.additionalInfo;
      if (!info || !info.qualification || !info.yoe) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Kindly complete details for your profile',
          path: ['additionalInfo'],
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

export const createOrderItemsSchema = z.object({
  labTestId: z.string().min(1, 'Lab Test is required'),
  labStaffId: z.string().optional().or(z.literal(null))
});

export const createPharmacySchema = z.object({
  name: z.string().min(1, 'Laboratory Name is required'),
  hospitalId: z.string().min(1, 'Hospital is required'),
  licenceNumber: z.string().min(4, "Licence number must be at least 4 digits."),
  phoneNumber: z.string().min(1, "Phone number is required").regex(/^([+]?\d{1,2}[-\s]?|)\d{3}[-\s]?\d{3}[-\s]?\d{4}$/, "Enter a valid phone number"),
  email: emailSchema,
  address: z.object({
    addressLine: z.string().min(1, "Address Line is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    country: z.string().min(1, "Country is required"),
    pinCode: z.string().min(1, "Pin Code is required").regex(/^\d{6}$/, "Enter a valid 6-digit pin code.")
  }),
  operatingHours: z.string().min(1, 'Operating hours are required').regex(/^(0?[1-9]|1[0-2]):[0-5][0-9]\s*(?:AM|PM|am|pm)\s*(?:to|-)\s*(0?[1-9]|1[0-2]):[0-5][0-9]\s*(?:AM|PM|am|pm)$/, "Enter valid operating hours.").optional(),
  additionalDetails: z.object({
    is24by7: z.boolean(),
    services: z.string().min(1, 'Services are required'),
    licenceExpiryDate: z.string().min(1, "Licence Expiry date is required").refine(
      (value) => !isNaN(Date.parse(value)), "Enter a valid date"
    ).refine(
      (value) => new Date(value) >= new Date(), "Expiry date can't be in past"
    ),
    accreditations: z.string().min(1, 'Accreditations are required')
  })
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
  appointmentDate: z
    .string()
    .min(1, "Appointment date is required")
    .refine((value) => !isNaN(Date.parse(value)), "Enter a valid date")
    .refine((value) => {
      // Create a date object at local midnight for the input
      const [year, month, day] = value.split('-').map(Number);
      const selectedDate = new Date(year, month - 1, day);
      
      // Create a date object at local midnight for today
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return selectedDate >= today;
    }, "Appointment date can't be in past"),
  timeSlot: z.string().optional().or(z.literal(null)),
});

export const addMedicineSchema = z.object({
  genericName: z.string().min(1, 'Generic Name is required'),
  brandName: z.string().optional().or(z.literal(null)),
  dosageForm: z.string().optional().or(z.literal(null)),
  strength: z.string().min(1, 'Strength is required'),
  manufacturer: z.string().min(1, 'Manufacturer is required'),
  requiresPrescription: z.boolean(),
})

export const addInventoryItem = z.object({
  medicineId: z.string().min(1, 'Medicine Name is required'),
  stockQuantity: z.coerce.number().min(0, "Stock Quantity is required"),
  restockIndicatorLevel: z.coerce.number().optional(),
  unitPrice: z.coerce.number().min(0, "Unit Price is required"),
  shelfLocation: z.string().optional(),
  lastRestockedDate: z.string().min(1, "Last Restocked Date is required").refine(
    (value) => !isNaN(Date.parse(value)), "Enter a valid date"
  ).refine(
    (value) => new Date(value) <= new Date(), "Initial/Last Restocked Date can't be in future"
  )
})


export const createEhrSchema = z.object({
  clinicalNotes: z.string().min(1, 'Clinical Notes are required'),
  diagnosis: z.string().min(1, 'Diagnosis is required'),
  vitals: z.object({
    bloodPressure: z.string().optional(),
    temperature: z.string().optional(),
    pulseRate: z.string().optional(),
  }).optional().or(z.literal(null)),
})


export const createPrescriptionItemSchema = z.object({
  medicineId: z.string().min(1, 'Medicine Name is required'),
  consumptionDosage: z.coerce.number().min(1, 'Consumption Dosage is required'),
  frequency: z.coerce.number().min(0, 'Frequency is required'),
  consumptionDuration: z.coerce.number().min(0, 'Consumption Duration is required'),
  durationUnit: z.string().min(1, 'Duration unit is required'),
  additionalDetails: z.string().optional(),
})

export const leaveSchema = z.object({
    hospitalId: z.string().min(1, "Hospital ID is required"),
    roleName: z.string().min(1, "Role name is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    reason: z
        .string()
        .min(1, "Reason is required")
        .max(500, "Reason must be under 500 characters"),
}).refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date cannot be earlier than start date",
    path: ["endDate"],
});