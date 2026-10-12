import { baseApi } from "./baseApi";

const doctorApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        getAllDoctor: builder.query({
            query: () => "/details/doctor",
            providesTags: ["Doctor", "Appointment"]
        }),

        viewDoctorProfile: builder.query({
            query: (userId) => `/user/view-profile?userId=${userId}`,
            providesTags: ["Doctor"]
        }),

    })
})

export const {
    useGetAllDoctorQuery,
    useViewDoctorProfileQuery
} = doctorApi;