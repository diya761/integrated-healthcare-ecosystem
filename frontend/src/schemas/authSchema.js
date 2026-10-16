import { z } from "zod";

export const emailSchema = z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email");

const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters");


export const loginSchema = z.object({
    email: emailSchema,
    password: passwordSchema
})

export const registerUserSchema = z.object({
    firstName: z.string().min(1, "First Name is required"),
    lastName: z.string().optional().or(z.literal("")),
    phone: z.string().min(1, "Phone number is required").regex(/^([+]?\d{1,2}[-\s]?|)\d{3}[-\s]?\d{3}[-\s]?\d{4}$/, "Enter a valid phone number"),
    dateOfBirth: z.string().min(1, "Date of Birth is required").refine(
        (value) => !isNaN(Date.parse(value)), "Enter a valid date"
    ).refine(
        (value) => new Date(value) <= new Date(), "Date of Birth can't be in future"
    ),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password")
})
    .refine(
        (data) => data.password === data.confirmPassword,
        {
            message: "Passwords do not match",
            path: ["confirmPassword"],
        }
    );

export const registerHospitalSchema = z.object({
    hospitalName: z.string().min(1, "Hospital Name is required"),
    registrationNo: z.string().min(1, "Registration Number is required"),
    hospitalPhone: z.string().min(1, "Phone number is required").regex(/^([+]?\d{1,2}[-\s]?|)\d{3}[-\s]?\d{3}[-\s]?\d{4}$/, "Enter a valid phone number"),
    hospitalEmail: emailSchema,
    address: z.object({
        addressLine: z.string().min(1, "Address Line is required"),
        city: z.string().min(1, "City is required"),
        state: z.string().min(1, "State is required"),
        country: z.string().min(1, "Country is required"),
        pinCode: z.string().min(1, "Pin Code is required").regex(/^\d{6}$/, "Enter a valid 6-digit pin code.")
    })
})

export const updateHospitalSchema = z.object({
    hospitalName: z.string().min(1, "Hospital Name is required"),
    registrationNo: z.string().min(1, "Registration Number is required"),
    hospitalPhone: z.string().min(1, "Phone number is required").regex(/^([+]?\d{1,2}[-\s]?|)\d{3}[-\s]?\d{3}[-\s]?\d{4}$/, "Enter a valid phone number"),
    hospitalEmail: emailSchema,
    adminEmail: emailSchema,
    address: z.object({
        addressLine: z.string().min(1, "Address Line is required"),
        city: z.string().min(1, "City is required"),
        state: z.string().min(1, "State is required"),
        country: z.string().min(1, "Country is required"),
        pinCode: z.string().min(1, "Pin Code is required").regex(/^\d{6}$/, "Enter a valid 6-digit pin code.")
    })
})