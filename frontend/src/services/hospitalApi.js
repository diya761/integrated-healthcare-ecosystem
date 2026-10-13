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

        joinHospitalStaffRequest: builder.mutation({
            query: (data) => ({
                url: "/join-hospital/request",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["HospitalStaffRequests"]
        }),

        getHospitalRoles: builder.query({
            query: (hospitalId) => ({
                url: `/hospital/get-roles?hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["Hospital"],
        }),

        getHospitalDepartments: builder.query({
            query: (hospitalId) => ({
                url: `/department/hospital?hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["Hospital", "Department"],
        }),

        getHospitalLabs: builder.query({
            query: (hospitalId) => ({
                url: `/laboratory/hospital?hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["Hospital", "Laboratory"],
        }),

        getHospitalPharmacies: builder.query({
            query: (hospitalId) => ({
                url: `/pharmacy/hospital?hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["Hospital", "Pharmacy"],
        }),

        getHospitalDoctors: builder.query({
            query: (hospitalId) => ({
                url: `/hospital/get-doctors?hospitalId=${hospitalId}`,
                method: "GET"
            }),
            providesTags: ["Hospital", "Doctor", "Appointment"],
        }),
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
    useGetHospitalRolesQuery,
    useJoinHospitalStaffRequestMutation,
    useGetHospitalDepartmentsQuery,
    useGetHospitalLabsQuery,
    useGetHospitalPharmaciesQuery,
    useGetHospitalDoctorsQuery
} = hospitalApi;