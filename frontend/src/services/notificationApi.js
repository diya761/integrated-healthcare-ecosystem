import { baseApi } from "./baseApi";

export const notificationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        viewNotifications: builder.query({
            query: () => ({
                url: "/notification/view-all",
                method: "GET" 
            }),
            providesTags: ["Notification"]
        }),

        deleteNotification: builder.mutation({
            query: (id) => ({
                url: `/notification/delete?notificationId=${id}`,
                method: "DELETE"
            }),
            invalidatesTags: ["Notification"]
        })
    })
});

export const {
    useViewNotificationsQuery,
    useDeleteNotificationMutation
} = notificationApi;