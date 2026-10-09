import { baseApi } from "./baseApi";

export const departmentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        addDepartment: builder.mutation({
            query: (data) => ({
                url: "/department/create",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Department", "Doctor"],
        }),

        getAllDepartment: builder.query({
            query: () => "/department/all",
            providesTags: ["Department"]
        }),

        deactivateDepartment: builder.mutation({
            query: (deptId) => ({
                url: `/department/deactivate?id=${deptId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Department"]
        }),
    })
})

export const {
    useAddDepartmentMutation,
    useDeactivateDepartmentMutation,
    useGetAllDepartmentQuery
} = departmentApi;