import { apiClient } from './client';

/**
 * Public Event Discovery (PublishedEventController)
 */
export async function listPublishedEvents({ q = '', page = 0, size = 9, sort = 'start,asc' } = {}) {
  const params = { page, size, sort };
  if (q && q.trim()) {
    params.q = q.trim();
  }
  const { data } = await apiClient.get('/api/v1/published-events', { params });
  return data;
}

export async function getPublishedEvent(eventId) {
  const { data } = await apiClient.get(`/api/v1/published-events/${eventId}`);
  return data;
}

/**
 * Ticket Purchase (TicketTypeController)
 */
export async function purchaseTicket(eventId, ticketTypeId) {
  await apiClient.post(`/api/v1/published-events/${eventId}/ticket-types/${ticketTypeId}/tickets`);
}

/**
 * Attendee Ticket Wallet & QR Pass (TicketController)
 */
export async function listMyTickets({ page = 0, size = 20, sort = 'createdAt,desc' } = {}) {
  const { data } = await apiClient.get('/api/v1/tickets', {
    params: { page, size, sort },
  });
  return data;
}

export async function getMyTicket(ticketId) {
  const { data } = await apiClient.get(`/api/v1/tickets/${ticketId}`);
  return data;
}

export async function getMyTicketQrCodeBlob(ticketId) {
  const { data } = await apiClient.get(`/api/v1/tickets/${ticketId}/qr-codes`, {
    responseType: 'blob',
  });
  return data;
}

/**
 * Organizer Event CRUD (EventController)
 */
export async function listOrganizerEvents({ page = 0, size = 10, sort = 'createdAt,desc' } = {}) {
  const { data } = await apiClient.get('/api/v1/events', {
    params: { page, size, sort },
  });
  return data;
}

export async function getOrganizerEvent(eventId) {
  const { data } = await apiClient.get(`/api/v1/events/${eventId}`);
  return data;
}

export async function createOrganizerEvent(payload) {
  const { data } = await apiClient.post('/api/v1/events', payload);
  return data;
}

export async function updateOrganizerEvent(eventId, payload) {
  const { data } = await apiClient.put(`/api/v1/events/${eventId}`, payload);
  return data;
}

export async function deleteOrganizerEvent(eventId) {
  await apiClient.delete(`/api/v1/events/${eventId}`);
}

/**
 * Gate Check-In & Validation (TicketValidationController)
 */
export async function validateTicket({ id, method }) {
  const { data } = await apiClient.post(
    '/api/v1/ticket-validations',
    { id, method },
    { skipErrorToast: true }
  );
  return data;
}

