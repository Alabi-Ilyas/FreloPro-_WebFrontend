import { baseApi } from './baseApi';

export const projectsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getClientProjects: builder.query<any, { status?: string } | void>({
      query: (params) => {
        const qs = params?.status ? `?status=${params.status}` : '';
        return `/projects/client/me${qs}`;
      },
      providesTags: ['ClientProjects'],
    }),
    getClientProjectById: builder.query<any, string>({
      query: (id) => `/projects/client/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'ClientProjects', id }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetClientProjectsQuery,
  useGetClientProjectByIdQuery,
} = projectsApi;
