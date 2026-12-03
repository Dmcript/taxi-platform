/** Unified API error format required by the TZ: { code, message, details? }. */
export interface ApiErrorBody {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/** Order lifecycle statuses (TZ.6 orders.status). */
export const ORDER_STATUSES = [
  'searching',
  'assigned',
  'driver_arrived',
  'in_progress',
  'completed',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Roles (TZ RBAC matrix). */
export const ROLES = ['passenger', 'driver', 'dispatcher', 'admin'] as const;
export type Role = (typeof ROLES)[number];

/** Vehicle classes / tariff classes. */
export const VEHICLE_CLASSES = ['economy', 'comfort', 'minivan'] as const;
export type VehicleClass = (typeof VEHICLE_CLASSES)[number];
