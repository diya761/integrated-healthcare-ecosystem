import { baseApi } from "./baseApi";

export const laboratoryApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        addLaboratory: builder.mutation({
            query: (data) => ({
                url: "/laboratory/create",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder"],
        }),

        getAllLaboratory: builder.query({
            query: () => "/laboratory/get-all",
            providesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

        getAllTests: builder.query({
            query: () => "/laboratory/get-all-tests",
            providesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

        deactivateLaboratory: builder.mutation({
            query: (labId) => ({
                url: `/laboratory/deactivate?labId=${labId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

        activateLaboratory: builder.mutation({
            query: (labId) => ({
                url: `/laboratory/activate?labId=${labId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

        addLabTest: builder.mutation({
            query: (data) => ({
                url: `/laboratory/lab-test/add`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder"],
        }),

        editLabTest: builder.mutation({
            query: (data) => ({
                url: `/laboratory/lab-test/update`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder"],
        }),

        getLabTests: builder.query({
            query: (labId) => `/laboratory/tests?labId=${labId}`,
            providesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

        removeLabTest: builder.mutation({
            query: (labTestId) => ({
                url: `/laboratory/lab-test/remove?labTestId=${labTestId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder"],
        }),

        getLabStaffDetails: builder.query({
            query: (labId) => ({
                url: `/laboratory/staff?labId=${labId}`,
                method: "GET"
            }),
            providesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),

        editLab: builder.mutation({
            query: (data) => ({
                url: "/laboratory/edit",
                method: "PATCH",
                body: data
            }),
            invalidatesTags: ["Laboratory", "LabStaff", "LabOrder"],
        }),

        getLabTestRequests: builder.query({
            query: (data) => ({
                url: `/laboratory/get-test-requests?labId`,
                method: "GET",
                body: data
            }),
            providesTags: ["Laboratory", "LabStaff", "LabOrder"]
        }),
    })
})

export const {
    useAddLaboratoryMutation,
    useDeactivateLaboratoryMutation,
    useActivateLaboratoryMutation,
    useGetAllLaboratoryQuery,
    useAddLabTestMutation,
    useGetLabTestsQuery,
    useRemoveLabTestMutation,
    useEditLabTestMutation,
    useGetLabStaffDetailsQuery,
    useEditLabMutation,
    useGetAllTestsQuery,
    useGetLabTestRequestsQuery
} = laboratoryApi;