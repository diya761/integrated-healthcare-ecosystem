import { baseApi } from "./baseApi";

export const hospitalApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        registerHospital: builder.mutation({

            query: (payload) => ({
                url: "/hospital/add/request",
                method: "POST",
                body: payload
            }),
            invalidatesTags: ["Hospital"],
        }),

        fetchStats: builder.query({

            query: () => ({
                url: "/hospital/fetch-stats",
                method: "GET"
            }),
            providesTags: ["Hospital"],
        }),

        getPendingRequests: builder.query({

            query: () => ({
                url: "/hospital/view-pending-requests",
                method: "GET"
            }),
            providesTags: ["Hospital"],
        }),

        getAllHospitalRequests: builder.query({

            query: () => ({
                url: "/hospital/view-all-requests",
                method: "GET"
            }),
            providesTags: ["Hospital"],
        }),

        getAllHospitals: builder.query({
            query: () => ({
                url: "/hospital/all",
                method: "GET"
            }),
            providesTags: ["Hospital"],
        }),

        getAllActiveHospitals: builder.query({
            query: () => ({
                url: "/hospital/all-active",
                method: "GET"
            }),
            providesTags: ["Hospital"],
        }),

        approveHospitalRequest: builder.mutation({
            query: (requestId) => ({
                url: "/hospital/add",
                method: "POST",
                body: requestId
            }),
            invalidatesTags: ["Hospital"],
        }),

        rejectHospitalRequest: builder.mutation({
            query: (requestId) => ({
                url: "/hospital/request/reject",
                method: "PUT",
                body: requestId
            }),
            invalidatesTags: ["Hospital"],
        }),

        deactivateHospital: builder.mutation({
            query: (hospitalId) => ({
                url: "/hospital/deactivate",
                method: "PATCH",
                body: hospitalId
            }),
            invalidatesTags: ["Hospital"],
        }),

        updateHospitalByAdmin: builder.mutation({
            query: (data) => ({
                url: "/hospital/update/admin",
                method: "PUT",
                body: data
            }),
            invalidatesTags: ["Hospital"],

        }),

        updateHospital: builder.mutation({
            query: (data) => ({
                url: "/hospital/update",
                method: "PUT",
                body: data
            }),
            invalidatesTags: ["Hospital"],

        }),

        joinHospitalRequest: builder.mutation({
            query: (data) => ({
                url: "/join-hospital/request",
                method: "POST",
                body: data
            }),
        })
    })
});

export const {
    useRegisterHospitalMutation,
    useFetchStatsQuery,
    useGetPendingRequestsQuery,
    useGetAllHospitalRequestsQuery,
    useGetAllHospitalsQuery,
    useGetAllActiveHospitalsQuery,
    useApproveHospitalRequestMutation,
    useRejectHospitalRequestMutation,
    useDeactivateHospitalMutation,
    useUpdateHospitalByAdminMutation,
    useUpdateHospitalMutation,
    useJoinHospitalRequestMutation
} = hospitalApi;