import { baseApi } from "./baseApi";

const userApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        viewProfile: builder.query({
            query: (userId) => ({
                url: `/user/view-profile?userId=${userId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Doctor", "Patient", "Hospital", "Department", "User"]
        }),

        viewPatientProfile: builder.query({
            query: (patientId) => ({
                url: `/user/patient/view-profile?patientId=${patientId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Doctor", "Patient", "Hospital", "Department", "User"]
        }),
    })
})

export const {
    useViewProfileQuery,
    useViewPatientProfileQuery
} = userApi;