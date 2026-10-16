import { baseApi } from "./baseApi";

export const pharmacyApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        addPharmacy: builder.mutation({
            query: (data) => ({
                url: "/pharmacy/add",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        editPharmacy: builder.mutation({
            query: (data) => ({
                url: `/pharmacy/update-details?id=${data.id}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        deactivatePharmacy: builder.mutation({
            query: (pharmacyId) => ({
                url: `/pharmacy/deactivate?id=${pharmacyId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        activatePharmacy: builder.mutation({
            query: (pharmacyId) => ({
                url: `/pharmacy/activate?id=${pharmacyId}`,
                method: "PATCH"
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        getPharmacyStaffDetails: builder.query({
            query: (pharmacyId) => ({
                url: `/pharmacy/staff?pharmacyId=${pharmacyId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff"],
        })
})
})

export const {
    useAddPharmacyMutation,
    useEditPharmacyMutation,
    useDeactivatePharmacyMutation,
    useActivatePharmacyMutation,
    useGetPharmacyStaffDetailsQuery
} = pharmacyApi;