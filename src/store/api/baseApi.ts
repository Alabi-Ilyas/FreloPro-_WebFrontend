import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://final-year-project-backend-zef7.onrender.com/api';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

// Intercept 401 (no token / expired) → clear storage and redirect to /auth
const baseQueryWithAuthGuard: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> =
  async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);
    if (result.error?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/auth';
      }
    }
    return result;
  };

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuthGuard,
  tagTypes: ['Dashboard', 'ClientProfile', 'UserProfile', 'Notifications', 'ClientAvailability', 'MyFreelancers', 'AvailableSlots', 'ClientAppointments', 'ClientProjects', 'ClientInvoices', 'Clients', 'FreelancerProjects', 'FreelancerInvoices', 'FreelancerAppointments', 'FreelancerAvailability'],
  endpoints: () => ({}),
});
