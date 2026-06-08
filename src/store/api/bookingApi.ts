import { baseApi } from './baseApi';
import { skipToken } from '@reduxjs/toolkit/query/react';

export { skipToken };

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyFreelancers: builder.query<any, void>({
      query: () => '/users/my-freelancers',
      providesTags: ['MyFreelancers'],
    }),
    getClients: builder.query<any, void>({
      query: () => '/clients',
      providesTags: ['Clients'],
    }),
    getAvailableSlots: builder.query<any, { freelancerId: string; date: string }>({
      query: ({ freelancerId, date }) =>
        `/appointments/available-slots?freelancerId=${freelancerId}&date=${date}`,
      providesTags: ['AvailableSlots'],
    }),
    getClientAvailableSlots: builder.query<any, { profileId: string; date: string }>({
      query: ({ profileId, date }) =>
        `/appointments/client-slots?profileId=${profileId}&date=${date}`,
      providesTags: ['AvailableSlots'],
    }),
    getClientAppointments: builder.query<any, void>({
      query: () => '/appointments/client/me',
      providesTags: ['ClientAppointments'],
    }),
    getFreelancerAppointments: builder.query<any, void>({
      query: () => '/appointments',
      providesTags: ['FreelancerAppointments'],
    }),
    bookSlot: builder.mutation<any, {
      freelancerId: string;
      title: string;
      date: string;
      time: string;
      duration?: number;
      meetingLink?: string;
      notes?: string;
    }>({
      query: (body) => ({ url: '/appointments/book', method: 'POST', body }),
      invalidatesTags: ['ClientAppointments', 'AvailableSlots'],
    }),
    createAppointment: builder.mutation<any, {
      clientId: string;
      title: string;
      date: string;
      time: string;
      duration?: number;
      meetingLink?: string;
      notes?: string;
    }>({
      query: (body) => ({ url: '/appointments', method: 'POST', body }),
      invalidatesTags: ['FreelancerAppointments', 'AvailableSlots'],
    }),
    cancelAppointment: builder.mutation<any, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({ url: `/appointments/${id}/cancel`, method: 'PATCH', body: { reason } }),
      invalidatesTags: ['ClientAppointments'],
    }),
  }),
  overrideExisting: false,
});

// re-export skipToken so pages can import from one place
export const {
  useGetMyFreelancersQuery,
  useGetClientsQuery,
  useGetAvailableSlotsQuery,
  useGetClientAvailableSlotsQuery,
  useGetClientAppointmentsQuery,
  useGetFreelancerAppointmentsQuery,
  useBookSlotMutation,
  useCreateAppointmentMutation,
  useCancelAppointmentMutation,
} = bookingApi;
