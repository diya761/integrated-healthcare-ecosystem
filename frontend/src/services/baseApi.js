import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
    reducerPath: "api",

    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    }),

    tagTypes: [
        "Auth",
        "User",
        "Hospital",
        "Doctor",
        "Patient",
        "Appointment"
    ],

    endpoints: () => ({}),
})