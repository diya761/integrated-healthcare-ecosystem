import { baseApi } from "./baseApi";

const prescriptionApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        createPrescription: builder.mutation({
            query: (appointmentId) => ({
                url: `/prescription/add?appointmentId=${appointmentId}`,
                method: "POST",
            }),
            invalidatesTags: ["Prescription", "Patient", "Doctor", "Appointment"]
        }),

        addPrescriptionItem: builder.mutation({
            query: (data) => ({
                url: `/prescription/add-item`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ["Prescription", "Patient", "Doctor", "Appointment"]
        }),

        editPrescriptionItem: builder.mutation({
            query: (data) => ({
                url: `/prescription/edit-item?itemId=${data.itemId}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ["Prescription", "Patient", "Doctor", "Appointment"]
        }),

        removePrescriptionItem: builder.mutation({
            query: (itemId) => ({
                url: `/prescription/remove-item?itemId=${itemId}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Prescription", "Patient", "Doctor", "Appointment"]
        }),

        viewPrescription: builder.query({
            query: (prescriptionId) => ({
                url: `/prescription/view?prescriptionId=${prescriptionId}`,
                method: "GET",
            }),
            providesTags: ["Prescription", "Patient", "Doctor", "Appointment"]
        }),

        getMedicineOptionsPrescription: builder.query({
            query: ({ prescriptionItemId, medicineId }) => ({
                url: `/prescription/get-medicine-options?prescriptionItemId=${prescriptionItemId}&medicineId=${medicineId}`,
                method: "GET",
            }),
            providesTags: ["Prescription", "Patient", "Medicine", "Pharmacy", "PharmacyInventory"]
        }),


        getMedicineOptions: builder.query({
            query: (medicineId) => ({
                url: `/prescription/get-medicine-options?medicineId=${medicineId}`,
                method: "GET",
            }),
            providesTags: ["Patient", "Medicine", "Pharmacy", "PharmacyInventory"]
        })
    }),

})

export const {
    useCreatePrescriptionMutation,
    useAddPrescriptionItemMutation,
    useEditPrescriptionItemMutation,
    useRemovePrescriptionItemMutation,
    useViewPrescriptionQuery,
    useLazyGetMedicineOptionsQuery,
    useLazyGetMedicineOptionsPrescriptionQuery
} = prescriptionApi;