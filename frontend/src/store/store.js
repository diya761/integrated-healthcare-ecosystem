import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "../services/baseApi";
// import { authReducer } from ""

export const store = configureStore({
    reducer: {
        // authReducer,

        [baseApi.reducerPath]: baseApi.reducer,
    },

    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
})