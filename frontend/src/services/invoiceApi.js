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
            query: ({ patientEmail, hospitalId }) => ({
                url: `/invoice/hospital/view-all?patientEmail=${patientEmail}&hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["Appointment", "Patient", "Hospital", "Invoice"]
        }),

    })
})

export const {
    useViewAppointmentInvoiceQuery,
    useViewHospitalInvoiceQuery,
    useViewPatientInvoiceQuery
} = invoiceApi;