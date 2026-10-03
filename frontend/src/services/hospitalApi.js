import { baseApi } from "./baseApi";

export const hospitalApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        registerHospital: builder.mutation({

            query: (payload) => ({
                url: "/hospital/add/request",
                method: "POST",
                body: payload
            }),
        }),
    })
});

export const { useRegisterHospitalMutation } = hospitalApi;