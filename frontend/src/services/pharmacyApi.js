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
        }),

        viewPharmacy: builder.query({
            query: (pharmacyId) => ({
                url: `/pharmacy/view?pharmacyId=${pharmacyId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        getMyPharmacies: builder.query({
            query: (userId) => ({
                url: `/pharmacy/me?userId=${userId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        viewInventory: builder.query({
            query: (pharmacyId) => ({
                url: `/pharmacy-inventory/view?pharmacyId=${pharmacyId}`,
                method: "GET"
            }),
            providesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        addInventoryItem: builder.mutation({
            query: (data) => ({
                url: `/pharmacy-inventory/add-item?pharmacyId=${data.pharmacyId}`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        editInventoryItem: builder.mutation({
            query: (data) => ({
                url: `/pharmacy-inventory/edit-item?itemId=${data.itemId}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff"],
        }),

        removeInventoryItem: builder.mutation({
            query: (itemId) => ({
                url: `/pharmacy-inventory/remove-item?itemId=${itemId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["Pharmacy", "PharmacyStaff"],
        }),
    })
})

export const {
    useAddPharmacyMutation,
    useEditPharmacyMutation,
    useDeactivatePharmacyMutation,
    useActivatePharmacyMutation,
    useGetPharmacyStaffDetailsQuery,
    useViewInventoryQuery,
    useViewPharmacyQuery,
    useGetMyPharmaciesQuery,
    useAddInventoryItemMutation,
    useEditInventoryItemMutation,
    useRemoveInventoryItemMutation
} = pharmacyApi;