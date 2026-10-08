import { setCredentials } from "../store/features/authSlice";
import { clearCredentials } from "../store/features/authSlice";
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

            async onQueryStarted(_, {dispatch, queryFulfilled}){
                try {
                    const { data } = await queryFulfilled;

                    dispatch(setCredentials(data));
                } catch (error) {
                    dispatch(clearCredentials)
                }
            }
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

        userExists: builder.query({
            query: (email) => ({
                url: `/user/exists?email=${email}`,
                method: "GET",
            }),
        }),

    }),
});

export const { 
    useLoginMutation, 
    useGetMeQuery, 
    useLazyGetMeQuery, 
    useRegisterUserMutation, 
    useLogoutMutation, 
    useLazyUserExistsQuery 
} = authApi;