import { baseApi } from "./baseApi";

const invoiceApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        viewAppointmentInvoice: builder.query({
            query: (appointmentId) => ({
                url: `/invoice/appointment?appointmentId=${appointmentId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Patient", "Hospital", "Invoice"]
        }),

        viewHospitalInvoice: builder.query({
            query: (hospitalId) => ({
                url: `/invoice/hospital/view-all?hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Patient", "Hospital", "Invoice"]
        }),

        viewPatientInvoice: builder.query({
            query: (patientId) => ({
                url: `/invoice/patient/view-all?patientId=${patientId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Patient", "Hospital", "Invoice"]
        }),

        viewInvoice: builder.query({
            query: (invoiceId) => ({
                url: `/invoice/view?invoiceId=${invoiceId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Patient", "Hospital", "Invoice"]
        }),
    })
})

export const {
    useViewAppointmentInvoiceQuery,
    useViewHospitalInvoiceQuery,
    useViewPatientInvoiceQuery,
    useViewInvoiceQuery
} = invoiceApi;