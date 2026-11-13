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

        updateProfile: builder.mutation({
            query: (data) => ({
                url: `/user/update-profile?userId=${data.userId}`,
                body: data,
                method: "PUT"
            })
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
    useUpdateProfileMutation,
    useViewPatientProfileQuery
} = userApi;