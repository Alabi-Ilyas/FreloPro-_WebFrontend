import { baseApi } from './baseApi';

export const freelancerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // ── Clients ───────────────────────────────────────────────────────────────
    getClients: builder.query<any, { search?: string; page?: number } | void>({
      query: (p: any) => {
        const qs = new URLSearchParams();
        if (p?.search) qs.set('search', p.search);
        if (p?.page)   qs.set('page', String(p.page));
        const q = qs.toString();
        return `/clients${q ? `?${q}` : ''}`;
      },
      providesTags: ['Clients'],
    }),
    getClientById: builder.query<any, string>({
      query: (id) => `/clients/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Clients', id }],
    }),
    createClient: builder.mutation<any, { name: string; email: string; phone?: string; notes?: string; color?: string; tags?: string[] }>({
      query: (body) => ({ url: '/clients', method: 'POST', body }),
      invalidatesTags: ['Clients'],
    }),
    updateClient: builder.mutation<any, { id: string; name?: string; email?: string; phone?: string; notes?: string; color?: string; tags?: string[] }>({
      query: ({ id, ...body }) => ({ url: `/clients/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Clients'],
    }),
    deleteClient: builder.mutation<any, string>({
      query: (id) => ({ url: `/clients/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Clients'],
    }),

    // ── Projects ──────────────────────────────────────────────────────────────
    getProjects: builder.query<any, { status?: string; clientId?: string } | void>({
      query: (p: any) => {
        const qs = new URLSearchParams();
        if (p?.status)   qs.set('status', p.status);
        if (p?.clientId) qs.set('clientId', p.clientId);
        const q = qs.toString();
        return `/projects${q ? `?${q}` : ''}`;
      },
      providesTags: ['FreelancerProjects'],
    }),
    getProjectById: builder.query<any, string>({
      query: (id) => `/projects/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'FreelancerProjects', id }],
    }),
    createProject: builder.mutation<any, { name: string; clientId: string; budget?: number; deadline?: string; description?: string; currency?: string; tags?: string[] }>({
      query: (body) => ({ url: '/projects', method: 'POST', body }),
      invalidatesTags: ['FreelancerProjects'],
    }),
    updateProject: builder.mutation<any, { id: string; name?: string; status?: string; budget?: number; deadline?: string; description?: string; tags?: string[] }>({
      query: ({ id, ...body }) => ({ url: `/projects/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['FreelancerProjects'],
    }),
    deleteProject: builder.mutation<any, string>({
      query: (id) => ({ url: `/projects/${id}`, method: 'DELETE' }),
      invalidatesTags: ['FreelancerProjects'],
    }),

    // ── Tasks ─────────────────────────────────────────────────────────────────
    getAllTasks: builder.query<any, { status?: string; projectId?: string } | void>({
      query: (p: any) => {
        const qs = new URLSearchParams();
        if (p?.status)    qs.set('status', p.status);
        if (p?.projectId) qs.set('projectId', p.projectId);
        const q = qs.toString();
        return `/tasks${q ? `?${q}` : ''}`;
      },
      providesTags: ['FreelancerProjects'],
    }),
    addTask: builder.mutation<any, { projectId: string; text: string; due?: string; status?: string }>({
      query: ({ projectId, ...body }) => ({ url: `/tasks/project/${projectId}`, method: 'POST', body }),
      invalidatesTags: ['FreelancerProjects'],
    }),
    updateTask: builder.mutation<any, { projectId: string; taskId: string; status?: string; text?: string; due?: string }>({
      query: ({ projectId, taskId, ...body }) => ({ url: `/tasks/project/${projectId}/${taskId}`, method: 'PATCH', body }),
      invalidatesTags: ['FreelancerProjects'],
    }),
    updateTaskStatus: builder.mutation<any, { projectId: string; taskId: string; status: string }>({
      query: ({ projectId, taskId, status }) => ({ url: `/tasks/project/${projectId}/${taskId}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['FreelancerProjects'],
    }),
    deleteTask: builder.mutation<any, { projectId: string; taskId: string }>({
      query: ({ projectId, taskId }) => ({ url: `/tasks/project/${projectId}/${taskId}`, method: 'DELETE' }),
      invalidatesTags: ['FreelancerProjects'],
    }),

    // ── Invoices ──────────────────────────────────────────────────────────────
    getInvoices: builder.query<any, { status?: string; clientId?: string; page?: number } | void>({
      query: (p: any) => {
        const qs = new URLSearchParams();
        if (p?.status)   qs.set('status', p.status);
        if (p?.clientId) qs.set('clientId', p.clientId);
        if (p?.page)     qs.set('page', String(p.page));
        const q = qs.toString();
        return `/invoices${q ? `?${q}` : ''}`;
      },
      providesTags: ['FreelancerInvoices'],
    }),
    getInvoiceById: builder.query<any, string>({
      query: (id) => `/invoices/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'FreelancerInvoices', id }],
    }),
    createInvoice: builder.mutation<any, { clientId: string; projectId?: string; items: { desc: string; qty: number; rate: number }[]; tax?: number; dueDate: string; notes?: string }>({
      query: (body) => ({ url: '/invoices', method: 'POST', body }),
      invalidatesTags: ['FreelancerInvoices'],
    }),
    updateInvoiceStatus: builder.mutation<any, { id: string; status: string; paidBy?: string }>({
      query: ({ id, ...body }) => ({ url: `/invoices/${id}/status`, method: 'PATCH', body }),
      invalidatesTags: ['FreelancerInvoices'],
    }),
    updateInvoice: builder.mutation<any, { id: string; items?: { desc: string; qty: number; rate: number }[]; tax?: number; dueDate?: string; notes?: string }>({
      query: ({ id, ...body }) => ({ url: `/invoices/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['FreelancerInvoices'],
    }),
    resolveReview: builder.mutation<any, { id: string; resolution: 'accept' | 'reject' }>({
      query: ({ id, resolution }) => ({ url: `/invoices/${id}/resolve-review`, method: 'PATCH', body: { resolution } }),
      invalidatesTags: ['FreelancerInvoices'],
    }),

    // ── Appointments ──────────────────────────────────────────────────────────
    getAppointments: builder.query<any, { from?: string; to?: string; status?: string } | void>({
      query: (p: any) => {
        const qs = new URLSearchParams();
        if (p?.from)   qs.set('from', p.from);
        if (p?.to)     qs.set('to', p.to);
        if (p?.status) qs.set('status', p.status);
        const q = qs.toString();
        return `/appointments${q ? `?${q}` : ''}`;
      },
      providesTags: ['FreelancerAppointments'],
    }),
    createAppointment: builder.mutation<any, {
      clientId: string; title: string; date: string; time: string;
      duration?: number; meetingLink?: string; notes?: string;
    }>({
      query: (body) => ({ url: '/appointments', method: 'POST', body }),
      invalidatesTags: ['FreelancerAppointments'],
    }),
    cancelAppointmentFreelancer: builder.mutation<any, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({ url: `/appointments/${id}/cancel`, method: 'PATCH', body: { reason } }),
      invalidatesTags: ['FreelancerAppointments'],
    }),
    completeAppointment: builder.mutation<any, { id: string; status: 'Completed' | 'No-show' }>({
      query: ({ id, status }) => ({ url: `/appointments/${id}/complete`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['FreelancerAppointments'],
    }),
    // Freelancer's own available slots for a given date
    getFreelancerAvailableSlots: builder.query<any, { freelancerId: string; date: string }>({
      query: ({ freelancerId, date }) =>
        `/appointments/available-slots?freelancerId=${freelancerId}&date=${date}`,
    }),
    // Client's self-reported availability (by ClientProfile ID)
    getClientAvailabilityByProfile: builder.query<any, string>({
      query: (profileId) => `/users/client-availability/${profileId}`,
      providesTags: ['ClientAvailability'],
    }),

    // ── Availability ──────────────────────────────────────────────────────────
    getAvailability: builder.query<any, void>({
      query: () => '/availability',
      providesTags: ['FreelancerAvailability'],
    }),
    updateAvailability: builder.mutation<any, { slots?: any[]; slotDuration?: number; bufferBetween?: number; timezone?: string; maxAdvanceDays?: number; minNoticeHours?: number }>({
      query: (body) => ({ url: '/availability', method: 'PUT', body }),
      invalidatesTags: ['FreelancerAvailability'],
    }),

  }),
  overrideExisting: false,
});

export const {
  useGetClientsQuery,
  useGetClientByIdQuery,
  useCreateClientMutation,
  useUpdateClientMutation,
  useDeleteClientMutation,
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useGetAllTasksQuery,
  useAddTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
  useGetInvoicesQuery,
  useGetInvoiceByIdQuery,
  useCreateInvoiceMutation,
  useUpdateInvoiceStatusMutation,
  useUpdateInvoiceMutation,
  useResolveReviewMutation,
  useGetAppointmentsQuery,
  useCreateAppointmentMutation,
  useCancelAppointmentFreelancerMutation,
  useCompleteAppointmentMutation,
  useGetFreelancerAvailableSlotsQuery,
  useGetClientAvailabilityByProfileQuery,
  useGetAvailabilityQuery,
  useUpdateAvailabilityMutation,
} = freelancerApi;
