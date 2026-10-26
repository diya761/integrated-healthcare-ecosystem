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
        }),

        viewDoctorAppointment: builder.query({
            query: (doctorId) => ({
                url: `/appointment/doctor/view-all?doctorId=${doctorId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Doctor", "Patient", "Hospital", "Department", "User"]
        }),

        viewHospitalAppointment: builder.query({
            query: (hospitalId) => ({
                url: `/appointment/hospital/view-all?hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Doctor", "Patient", "Hospital", "Department", "User"]
        }),

        viewMyAppointment: builder.query({
            query: (userId) => ({
                url: `/appointment/patient/view-all?userId=${userId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Doctor", "Patient", "Hospital", "Department", "User"]
        }),

        startAppointment: builder.mutation({
            query: (appointmentId) => ({
                url: `/appointment/start?appointmentId=${appointmentId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Appointment", "Doctor", "Patient", "Pharmacy", "Laboratory"]
        }),

        getAppointmentDetails: builder.query({
            query: (appointmentId) => ({
                url: `/appointment/get-details?appointmentId=${appointmentId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Doctor", "Patient", "Hospital", "Department", "User"]
        }),
        
        createEhr: builder.mutation({
            query: (data) => ({
                url: "/ehr/create",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Appointment", "Doctor", "Patient", "Pharmacy", "Laboratory"]
        }),

        editEhr: builder.mutation({
            query: (data) => ({
                url: `/ehr/edit?ehrId=${data.ehrId}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["Appointment", "Doctor", "Patient", "Pharmacy", "Laboratory"]
        }),

        viewEhr: builder.query({
            query: (appointmentId) => ({
                url: `/ehr/view?appointmentId=${appointmentId}`,
                method: "GET",
            }),
            providesTags: ["Appointment", "Doctor", "Patient", "Pharmacy", "Laboratory"]
        }),

        completeAppointment: builder.mutation({
            query: (appointmentId) => ({
                url: `/appointment/change-status?appointmentId=${appointmentId}&status=COMPLETED`,
                method: "PATCH",
            }),
            invalidatesTags: ["Appointment", "Doctor", "Patient", "Pharmacy", "Laboratory"]
        }),
    })
})

export const {
    useBookAppointmentMutation,
    useViewDoctorAppointmentQuery,
    useViewHospitalAppointmentQuery,
    useViewMyAppointmentQuery,
    useCreateEhrMutation,
    useEditEhrMutation,
    useStartAppointmentMutation,
    useGetAppointmentDetailsQuery,
    useViewEhrQuery,
    useCompleteAppointmentMutation
} = appointmentApi;