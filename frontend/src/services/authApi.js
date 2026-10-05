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

        getMe: builder.query({
            query: () => ("/auth/get-me"),
            providesTags: ["Auth"],
        }),

        registerUser: builder.mutation({
            query: (userData) => ({
                url: "/user/register",
                method: "POST",
                body: userData
            }),
            invalidatesTags: ["Auth"],
        }),

        logout: builder.mutation({
            query: () => ({
                url: "/auth/logout",
                method: "POST"
            }),
            invalidatesTags: ["Auth"],
        }),

    }),
});

export const { useLoginMutation, useGetMeQuery, useLazyGetMeQuery, useRegisterUserMutation, useLogoutMutation } = authApi;