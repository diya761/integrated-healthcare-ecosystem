import { baseApi } from "./baseApi";

export const laboratoryApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        addLaboratory: builder.mutation({
            query: (data) => ({
                url: "/laboratory/create",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Laboratory", "LabStaff"],
        }),

        getAllLaboratory: builder.query({
            query: () => "/laboratory/get-all",
            providesTags: ["Laboratory", "LabStaff"]
        }),

        deactivateLaboratory: builder.mutation({
            query: (labId) => ({
                url: `/laboratory/deactivate?labId=${labId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Laboratory", "LabStaff"]
        }),

        activateLaboratory: builder.mutation({
            query: (labId) => ({
                url: `/laboratory/activate?labId=${labId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Laboratory", "LabStaff"]
        }),

        addLabTest: builder.mutation({
            query: (data) => ({
                url: `/laboratory/lab-test/add`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Laboratory", "LabStaff"],
        }),

        editLabTest: builder.mutation({
            query: (data) => ({
                url: `/laboratory/lab-test/update`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Laboratory", "LabStaff"],
        }),

        getLabTests: builder.query({
            query: (labId) => `/laboratory/tests?labId=${labId}`,
            providesTags: ["Laboratory", "LabStaff"]
        }),

        removeLabTest: builder.mutation({
            query: (labTestId) => ({
                url: `/laboratory/lab-test/remove?labTestId=${labTestId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Laboratory", "LabStaff"],
        }),

        getLabStaffDetails: builder.query({
            query: (labId) => ({
                url: `/laboratory/staff?labId=${labId}`,
                method: "GET"
            }),
            providesTags: ["Laboratory", "LabStaff"]
        }),

        editLab: builder.mutation({
            query: (data) => ({
                url: "/laboratory/edit",
                method: "PATCH",
                body: data
            }),
            invalidatesTags: ["Laboratory", "LabStaff"],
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
    useEditLabMutation
} = laboratoryApi;