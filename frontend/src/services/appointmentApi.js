import { baseApi } from "./baseApi";

const appointmentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        bookAppointment: builder.mutation({
            query: (data) => ({
                url: "/appointment/book",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["Appointment"]
        })
        
    })
})

export const {
    useBookAppointmentMutation
} = appointmentApi;