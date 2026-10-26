import { baseApi } from "./baseApi";

export const pharmacyOrderApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        createPrescriptionOrder: builder.mutation({
            query: (data) => ({
                url: "/pharmacy-order/prescription/create",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription"],
        }),

        placePharmacyOrder: builder.mutation({
            query: (orderId) => ({
                url: `/pharmacy-order/place?orderId=${orderId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription"],
        }),

        viewDraftOrder: builder.query({
            query: (prescriptionId) => ({
                url: `/pharmacy-order/get-draft?prescriptionId=${prescriptionId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription"],
        }),

        editRequestedQuantity: builder.mutation({
            query: ({ orderItemId, quantity }) => ({
                url: '/pharmacy-order/patient/edit-quantity',
                method: 'PATCH',
                params: { orderItemId: orderItemId, quantity }
            }),
        })

    })
})

export const {
    useCreatePrescriptionOrderMutation,
    usePlacePharmacyOrderMutation,
    useViewDraftOrderQuery,
    useEditRequestedQuantityMutation
} = pharmacyOrderApi;