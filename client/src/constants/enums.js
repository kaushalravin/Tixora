export const EventStatusEnum = Object.freeze({
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
});

export const TicketStatusEnum = Object.freeze({
  PUBLISHED: 'PUBLISHED',
  CANCELLED: 'CANCELLED',
});

export const QrCodeStatusEnum = Object.freeze({
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
});

export const TicketValidationMethodEnum = Object.freeze({
  QR_SCAN: 'QR_SCAN',
  MANUAL: 'MANUAL',
});

export const TicketValidationStatusEnum = Object.freeze({
  VALID: 'VALID',
  INVALID: 'INVALID',
  EXPIRED: 'EXPIRED',
});

export const UserRoleEnum = Object.freeze({
  ATTENDEE: 'ATTENDEE',
  ORGANIZER: 'ORGANIZER',
  STAFF: 'STAFF',
});

