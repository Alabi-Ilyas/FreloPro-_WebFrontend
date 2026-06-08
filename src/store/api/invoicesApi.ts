import { baseApi } from './baseApi';

export const invoicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getClientInvoices: builder.query<any, { status?: string; page?: number } | void>({
      query: (params) => {
        const p = params as any;
        const qs = new URLSearchParams();
        if (p?.status) qs.set('status', p.status);
        if (p?.page)   qs.set('page',   String(p.page));
        const q = qs.toString();
        return `/invoices/client/me${q ? `?${q}` : ''}`;
      },
      providesTags: ['ClientInvoices'],
    }),
    getClientInvoiceById: builder.query<any, string>({
      query: (id) => `/invoices/client/me/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'ClientInvoices', id }],
    }),
    markInvoicePaid: builder.mutation<any, { id: string; paidBy?: string }>({
      query: ({ id, paidBy }) => ({
        url: `/invoices/client/me/${id}/mark-paid`,
        method: 'PATCH',
        body: { paidBy },
      }),
      invalidatesTags: ['ClientInvoices', 'Dashboard'],
    }),
    disputeInvoice: builder.mutation<any, { id: string; note?: string }>({
      query: ({ id, note }) => ({
        url: `/invoices/client/me/${id}/dispute`,
        method: 'PATCH',
        body: { note },
      }),
      invalidatesTags: ['ClientInvoices'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetClientInvoicesQuery,
  useGetClientInvoiceByIdQuery,
  useMarkInvoicePaidMutation,
  useDisputeInvoiceMutation,
} = invoicesApi;
