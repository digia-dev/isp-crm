import { api } from './api';

// ─── Tickets ───────────────────────────────────────────────────────────────

export const ticketService = {
  list: (params?: {
    status?: string;
    priority?: string;
    assigned_to_id?: string;
    page?: number;
    limit?: number;
  }) => api.get('/tickets', { params }).then((r) => r.data),

  getOne: (id: string) => api.get(`/tickets/${id}`).then((r) => r.data),

  getEscalated: (page = 1, limit = 20) =>
    api.get('/tickets/escalated', { params: { page, limit } }).then((r) => r.data),

  create: (payload: {
    customer_id: string;
    subject: string;
    description: string;
    category?: string;
    priority?: string;
    assigned_to_id?: string;
  }) => api.post('/tickets', payload).then((r) => r.data),

  update: (id: string, payload: object) =>
    api.patch(`/tickets/${id}`, payload).then((r) => r.data),

  escalate: (id: string, payload: { escalated_to_id: string; reason: string }) =>
    api.post(`/tickets/${id}/escalate`, payload).then((r) => r.data),

  resolve: (id: string, payload: { resolution_notes: string }) =>
    api.post(`/tickets/${id}/resolve`, payload).then((r) => r.data),

  close: (id: string) => api.post(`/tickets/${id}/close`).then((r) => r.data),

  addComment: (id: string, payload: { content: string; is_internal?: boolean }) =>
    api.post(`/tickets/${id}/comments`, payload).then((r) => r.data),
};

// ─── SLA Rules ────────────────────────────────────────────────────────────

export const slaService = {
  list: () => api.get('/sla-rules').then((r) => r.data),

  create: (payload: {
    priority: string;
    response_time_minutes: number;
    resolution_time_minutes: number;
    description?: string;
  }) => api.post('/sla-rules', payload).then((r) => r.data),

  update: (id: string, payload: object) =>
    api.patch(`/sla-rules/${id}`, payload).then((r) => r.data),

  remove: (id: string) => api.delete(`/sla-rules/${id}`).then((r) => r.data),
};

// ─── Notifications ────────────────────────────────────────────────────────

export const notificationService = {
  list: (page = 1, limit = 20) =>
    api.get('/notifications', { params: { page, limit } }).then((r) => r.data),

  getUnreadCount: () =>
    api.get('/notifications/unread-count').then((r) => r.data),

  markRead: (id: string) =>
    api.patch(`/notifications/${id}/read`).then((r) => r.data),

  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data),

  getPreferences: () =>
    api.get('/notifications/preferences').then((r) => r.data),

  upsertPreferences: (
    preferences: Array<{
      event_type: string;
      channel: string;
      is_enabled: boolean;
    }>,
  ) => api.post('/notifications/preferences', { preferences }).then((r) => r.data),
};
