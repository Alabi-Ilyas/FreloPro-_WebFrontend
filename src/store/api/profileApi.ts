import { baseApi } from './baseApi';

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getClientPortalProfile: builder.query<any, void>({
      query: () => '/clients/portal/me',
      providesTags: ['ClientProfile'],
    }),
    updateClientPortalProfile: builder.mutation<any, { phone?: string; notes?: string }>({
      query: (body) => ({ url: '/clients/portal/me', method: 'PATCH', body }),
      invalidatesTags: ['ClientProfile'],
    }),
    getUserProfile: builder.query<any, void>({
      query: () => '/users/profile',
      providesTags: ['UserProfile'],
    }),
    updateUserProfile: builder.mutation<any, { name?: string; businessName?: string }>({
      query: (body) => ({ url: '/users/profile', method: 'PATCH', body }),
      invalidatesTags: ['UserProfile'],
    }),
    updateUserEmail: builder.mutation<any, { email: string; password: string }>({
      query: (body) => ({ url: '/users/email', method: 'PATCH', body }),
      invalidatesTags: ['UserProfile'],
    }),
    updateUserPreferences: builder.mutation<any, { currency?: string; language?: string; timezone?: string }>({
      query: (body) => ({ url: '/users/preferences', method: 'PATCH', body }),
      invalidatesTags: ['UserProfile'],
    }),
    updateUserNotifications: builder.mutation<any, { newBooking?: boolean; invoicePaid?: boolean; deadlineReminder?: boolean; taskOverdue?: boolean }>({
      query: (body) => ({ url: '/users/notifications', method: 'PATCH', body }),
      invalidatesTags: ['UserProfile'],
    }),
    changePassword: builder.mutation<any, { currentPassword: string; newPassword: string }>({
      query: (body) => ({ url: '/auth/change-password', method: 'POST', body }),
    }),
    deleteAccount: builder.mutation<any, void>({
      query: () => ({ url: '/users/account', method: 'DELETE' }),
    }),
    getClientAvailability: builder.query<any, void>({
      query: () => '/users/availability',
      providesTags: ['ClientAvailability'],
    }),
    updateClientAvailability: builder.mutation<any, { slots: { day: string; on: boolean; start: string; end: string }[] }>({
      query: (body) => ({ url: '/users/availability', method: 'PUT', body }),
      invalidatesTags: ['ClientAvailability'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetClientPortalProfileQuery,
  useUpdateClientPortalProfileMutation,
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
  useUpdateUserEmailMutation,
  useUpdateUserPreferencesMutation,
  useUpdateUserNotificationsMutation,
  useChangePasswordMutation,
  useDeleteAccountMutation,
  useGetClientAvailabilityQuery,
  useUpdateClientAvailabilityMutation,
} = profileApi;
