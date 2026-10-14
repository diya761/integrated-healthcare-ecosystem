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

        activateDepartment: builder.mutation({
            query: (deptId) => ({
                url: `/department/activate?deptId=${deptId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Department"]
        }),

        getDeptDoctors: builder.query({
            query: (deptId) => ({
                url: `/department/doctors?deptId=${deptId}`,
                method: "GET"
            }),
            providesTags: ["Department", "Doctor"]
        })
    })
})

export const {
    useAddDepartmentMutation,
    useDeactivateDepartmentMutation,
    useActivateDepartmentMutation,
    useGetAllDepartmentQuery,
    useGetDeptDoctorsQuery
} = departmentApi;