import { baseApi } from './baseApi';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getClientDashboard: builder.query<any, void>({
      query: () => '/dashboard/client',
      providesTags: ['Dashboard'],
    }),
    getFreelancerDashboard: builder.query<any, void>({
      query: () => '/dashboard/freelancer',
      providesTags: ['Dashboard'],
    }),
  }),
  overrideExisting: false,
});

export const { useGetClientDashboardQuery, useGetFreelancerDashboardQuery } = dashboardApi;
