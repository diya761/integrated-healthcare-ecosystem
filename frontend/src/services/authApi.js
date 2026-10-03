import { baseApi } from "./baseApi";

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        login: builder.mutation({
            query: (credentials) => ({
                url: "/auth/login",
                method: "POST",
                body: credentials,
            }),
        }),
        registerUser: builder.mutation({
            query: (userData) => ({
                url: "/user/register",
                method: "POST",
                body: userData
            }),

        }),
    }),
});

export const { useLoginMutation, useRegisterUserMutation } = authApi;