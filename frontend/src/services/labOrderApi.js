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

        deleteLabOrder: builder.mutation({
            query: ({ labOrderId }) => ({
                url: `/lab-order/delete?labOrderId=${labOrderId}`,
                method: "DELETE",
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
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment", "Invoice"]
        }),

        getLabTestRequests: builder.query({
            query: (labIds) => ({
                url: `/lab-order/get-test-requests?labIds=${labIds}`,
                method: "GET",
            }),
            providesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

        scheduleLabTest: builder.mutation({
            query: (data) => ({
                url: `/lab-order/schedule-test`,
                method: "PUT",
                body: data
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        markInProgressLabTest: builder.mutation({
            query: (itemId) => ({
                url: `/lab-order/item/mark-in-progress?itemId=${itemId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        markNoShowLabTest: builder.mutation({
            query: (itemId) => ({
                url: `/lab-order/item/mark-no-show?itemId=${itemId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        uploadLabTestResult: builder.mutation({
            query: ({ itemId, file }) => {
                const formData = new FormData();
                formData.append("file", file);

                return {
                    url: `/lab-order/item/add-results?itemId=${itemId}`,
                    method: "PATCH",
                    body: formData
                }
            },
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        getLabTestResult: builder.query({
            query: (itemId) => ({
                url: `lab-order/item/${itemId}/result`,
                method: "GET",
            }),
            providesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor", "Appointment"]
        }),

        viewPatientLabOrders: builder.query({
            query: (patientId) => ({
                url: `/lab-order/patient/view-all?patientId=${patientId}`,
                method: "GET",
            }),
            providesTags: ["Laboratory", "LabStaff", "LabOrder", "Patient", "Doctor"]
        }),


        viewPendingLabOrder: builder.query({
            query: (createdById) => ({
                url: `/lab-order/view-pending?createdById=${createdById}`,
                method: "GET",
            }),
            providesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

        viewDraftLabOrdersByStaff: builder.query({
            query: (createdById) => ({
                url: `/lab-order/staff/view-pending?createdById=${createdById}`,
                method: "GET",
            }),
            providesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

    })
})

export const {
    useCreateLabOrderMutation,
    useAddLabOrderItemMutation,
    useCancelLabOrderItemMutation,
    useViewLabOrderQuery,
    useRemoveLabOrderItemMutation,
    useConfirmLabOrderMutation,
    useGetLabTestRequestsQuery,
    useScheduleLabTestMutation,
    useUploadLabTestResultMutation,
    useLazyGetLabTestResultQuery,
    useMarkInProgressLabTestMutation,
    useMarkNoShowLabTestMutation,
    useViewPatientLabOrdersQuery,
    useViewPendingLabOrderQuery,
    useViewDraftLabOrdersByStaffQuery,
    useDeleteLabOrderMutation
} = labOrderApi;