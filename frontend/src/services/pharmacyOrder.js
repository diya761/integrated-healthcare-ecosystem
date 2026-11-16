import { baseApi } from "./baseApi";

export const pharmacyOrderApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        createPharmacyOrder: builder.mutation({
            query: (data) => ({
                url: "/pharmacy-order/create",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "PharmacyOrder"],
        }),
        
        createPrescriptionOrder: builder.mutation({
            query: (data) => ({
                url: "/pharmacy-order/prescription/create",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription", "PharmacyOrder"],
        }),

        createPatientPharmacyOrder: builder.mutation({
            query: (data) => ({
                url: "/pharmacy-order/patient/create",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "PharmacyOrder"],
        }),

        placePharmacyOrder: builder.mutation({
            query: (orderIds) => ({
                url: `/pharmacy-order/place`,
                method: "PATCH",
                body: orderIds
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription", "PharmacyOrder"],
        }),

        viewDraftOrder: builder.query({
            query: (prescriptionId) => ({
                url: `/pharmacy-order/get-draft?prescriptionId=${prescriptionId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription", "PharmacyOrder"],
        }),

        editRequestedQuantity: builder.mutation({
            query: ({ orderItemId, quantity }) => ({
                url: '/pharmacy-order/patient/edit-quantity',
                method: 'PATCH',
                params: { orderItemId: orderItemId, quantity }
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription", "PharmacyOrder"],
        }),

        removeOrderItem: builder.mutation({
            query: ({ itemId }) => ({
                url: '/pharmacy-order/remove-item',
                method: 'DELETE',
                params: { itemId: itemId }
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription", "PharmacyOrder"],
        }),

        viewAllOrdersPharmacy: builder.query({
            query: (pharmacyId) => ({
                url: `/pharmacy-order/view-all?pharmacyId=${pharmacyId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff", "Prescription", "PharmacyOrder"],
        }),

        saveOrderInProgress: builder.mutation({
            query: (data) => ({
                url: '/pharmacy-order/edit-order',
                method: 'PATCH',
                body: data
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription", "PharmacyOrder"],
        }),

        completeOrder: builder.mutation({
            query: (data) => ({
                url: '/pharmacy-order/complete-order',
                method: 'PATCH',
                body: data
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription", "PharmacyOrder", "Invoice"],
        }),

        addPharmacyOrderItem: builder.mutation({
            query: (data) => ({
                url: `/pharmacy-order/add-item?orderId=${data.orderId}`,
                method: 'PUT',
                body: data
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff", "Patient", "Prescription", "PharmacyOrder", "Invoice"],
        }),

        viewAllOrdersPatient: builder.query({
            query: (userId) => ({
                url: `/pharmacy-order/patient/view-all?userId=${userId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff", "Prescription", "PharmacyOrder", "Patient"],
        }),

        viewDraftOrdersPharmacy: builder.query({
            query: (pharmacyId) => ({
                url: `/pharmacy-order/view-my-drafts?pharmacyId=${pharmacyId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff", "PharmacyOrder"],
        }),
    })
})

export const {
    useCreatePrescriptionOrderMutation,
    usePlacePharmacyOrderMutation,
    useViewDraftOrderQuery,
    useEditRequestedQuantityMutation,
    useRemoveOrderItemMutation,
    useViewAllOrdersPharmacyQuery,
    useCompleteOrderMutation,
    useAddPharmacyOrderItemMutation,
    useSaveOrderInProgressMutation,
    useViewAllOrdersPatientQuery,
    useCreatePatientPharmacyOrderMutation,
    useViewDraftOrdersPharmacyQuery,
    useCreatePharmacyOrderMutation
} = pharmacyOrderApi;