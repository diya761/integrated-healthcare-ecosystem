import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQuerywithAuth } from "./baseQuery";

export const baseApi = createApi({
    reducerPath: "api",

    baseQuery: baseQuerywithAuth,

    tagTypes: [
        "Auth",
        "User",
        "Hospital",
        "HospitalStaffRequests",
        "Department",
        "Doctor",
        "Laboratory",
        "LabStaff",
        "Pharmacy",
        "PharmacyStaff",
        "PharmacyInventory",
        "Medicine",
        "Patient",
        "Appointment",
        "Prescription",
        "Invoice",
        "Notification",
        "Leave"
    ],

    endpoints: () => ({}),
})