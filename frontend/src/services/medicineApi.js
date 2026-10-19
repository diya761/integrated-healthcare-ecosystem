import { baseApi } from "./baseApi";

export const medicineApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        viewAllMedicines: builder.query({
            query: () => "/medicine/view-all",
            providesTags: ["Medicine", "Pharmacy", "PharmacyInventory"]
        }),

        addMedicine: builder.mutation({
            query: (data) => ({
                url: "/medicine/add",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Medicine", "Pharmacy", "PharmacyInventory"]
        }),

        updateMedicine: builder.mutation({
            query: (data) => ({
                url: `/medicine/update?medicineId=${data.medicineId}`,
                method: "PUT",
                body: data,
                responseHandler: (response) => response.text(), 
            }),
            invalidatesTags: ["Medicine", "Pharmacy", "PharmacyInventory"]
        }),

        deleteMedicine: builder.mutation({
            query: (medicineId) => ({
                url: `/medicine/delete?medicineId=${medicineId}`,
                method: "DELETE"
            }),
            invalidatesTags: ["Medicine", "Pharmacy", "PharmacyInventory"]
        }),

    })
})

export const {
    useViewAllMedicinesQuery,
    useAddMedicineMutation,
    useUpdateMedicineMutation,
    useDeleteMedicineMutation
} = medicineApi;