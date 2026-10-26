import { baseApi } from "./baseApi";

const labOrderApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        createLabOrder: builder.mutation({
            query: (data) => ({
                url: `/lab-order/create`,
                method: "POST",
                body: data
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        addLabOrderItem: builder.mutation({
            query: (data) => ({
                url: `/lab-order/add-item?labOrderId=${data.labOrderId}`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        cancelLabOrderItem: builder.mutation({
            query: (itemId) => ({
                url: `/lab-order/cancel-item?itemId=${itemId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        removeLabOrderItem: builder.mutation({
            query: (itemId) => ({
                url: `/lab-order/remove-item?itemId=${itemId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        viewLabOrder: builder.query({
            query: (labOrderId) => ({
                url: `/lab-order/view?labOrderId=${labOrderId}`,
                method: "GET",
            }),
            providesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        confirmLabOrder: builder.mutation({
            query: (labOrderId) => ({
                url: `/lab-order/confirm?labOrderId=${labOrderId}`,
                method: "PUT",
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),
    })
})

export const {
    useCreateLabOrderMutation,
    useAddLabOrderItemMutation,
    useCancelLabOrderItemMutation,
    useViewLabOrderQuery,
    useRemoveLabOrderItemMutation,
    useConfirmLabOrderMutation
} = labOrderApi;