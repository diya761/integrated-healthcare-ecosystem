import { baseApi } from "./baseApi";

export const hospitalStaffApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        viewStaffRequests: builder.query({
            query: (hospitalId) => ({
                url: `/join-hospital/view-requests?hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["HospitalStaffRequests"]
        }),

        approveStaffRequest: builder.mutation({
            query: (requestId) => ({
                url: `/join-hospital/approve?requestId=${requestId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["HospitalStaffRequests"]
        }),

        rejectStaffRequest: builder.mutation({
            query: (requestId) => ({
                url: `/join-hospital/reject?requestId=${requestId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["HospitalStaffRequests"]
        }),


        removeUserHospitalRole: builder.mutation({
            query: (identityId) => ({
                url: `/join-hospital/remove-role?identityId=${identityId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["HospitalStaffRequests", "LabStaff", "Doctor"]
        })
    })
});

export const {
    useViewStaffRequestsQuery,
    useApproveStaffRequestMutation,
    useRejectStaffRequestMutation,
    useRemoveUserHospitalRoleMutation
} = hospitalStaffApi;
