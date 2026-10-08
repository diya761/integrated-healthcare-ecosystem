import { fetchBaseQuery } from "@reduxjs/toolkit/query"
import { clearCredentials } from '../store/features/authSlice'

const rawBaseQuery = fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    credentials: "include",
    headers: {
        "Content-Type": "application/json",
    },
});

export const baseQuerywithAuth = async (
    args, api, extraOptions
) => {

    const result = await rawBaseQuery(args, api, extraOptions);

    if (result.error?.status === 401) {

        const url = typeof args === "string" ? args : args?.url;

        if (url !== "/auth/login") {
            api.dispatch(clearCredentials());

            await rawBaseQuery({ // avoid intercepting logout request
                url: "/auth/logout",
                method: "POST"
            },
                api,
                extraOptions
            )

            window.location.href = "/login";
        }
    }
    return result;
}
