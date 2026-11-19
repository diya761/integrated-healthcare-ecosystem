import { baseApi } from "./baseApi";

export const leaveApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        applyLeave: builder.mutation({
            query: (data) => ({
                url: "/leave/apply",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Leave", "Appointment"]
        }),

        approveLeave: builder.mutation({
            query: (leaveId) => ({
                url: `/leave/approve?leaveId=${leaveId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Leave", "Appointment"]
        }),

        rejectLeave: builder.mutation({
            query: (leaveId) => ({
                url: `/leave/reject?leaveId=${leaveId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Leave", "Appointment"]
        }),

        cancelLeave: builder.mutation({
            query: (leaveId) => ({
                url: `/leave/cancel?leaveId=${leaveId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Leave", "Appointment"]
        }),


        viewMyLeaves: builder.query({
            query: () => `/leave/view-all`,
            providesTags: ["Leave", "Appointment"]
        }),

        viewMyHospitalLeaves: builder.query({
            query: (hospitalId) => `/leave/hospital/view-all?hospitalId=${hospitalId}`,
            providesTags: ["Leave", "Appointment"]
        }),
    })
})

export const {
    useApplyLeaveMutation,
    useApproveLeaveMutation,
    useRejectLeaveMutation,
    useCancelLeaveMutation,
    useViewMyLeavesQuery,
    useViewMyHospitalLeavesQuery
} = leaveApi;