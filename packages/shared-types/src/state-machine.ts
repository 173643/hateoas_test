import { OrderAction, OrderStatus, UserRole } from './enums';

export interface TransitionRule {
  from: OrderStatus[];
  to: OrderStatus;
  allowedRoles: UserRole[];
  method: 'POST' | 'PATCH' | 'GET';
  endpointSuffix: string; // np. '/pay', '/ship'
  label: string;
}

/**
 * Centralna definicja maszyny stanów zamówienia.
 */
export const ORDER_TRANSITIONS: Record<OrderAction, TransitionRule> = {
  [OrderAction.PAY]: {
    from: [OrderStatus.CREATED],
    to: OrderStatus.PAID,
    allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
    method: 'POST',
    endpointSuffix: '/pay',
    label: 'Opłać zamówienie',
  },
  [OrderAction.SHIP]: {
    from: [OrderStatus.PAID],
    to: OrderStatus.SHIPPED,
    allowedRoles: [UserRole.WAREHOUSE, UserRole.ADMIN],
    method: 'POST',
    endpointSuffix: '/ship',
    label: 'Wyślij paczkę',
  },
  [OrderAction.DELIVER]: {
    from: [OrderStatus.SHIPPED],
    to: OrderStatus.DELIVERED,
    allowedRoles: [UserRole.WAREHOUSE, UserRole.ADMIN],
    method: 'POST',
    endpointSuffix: '/deliver',
    label: 'Potwierdź dostarczenie',
  },
  [OrderAction.CANCEL]: {
    from: [OrderStatus.CREATED, OrderStatus.PAID],
    to: OrderStatus.CANCELLED,
    allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
    method: 'POST',
    endpointSuffix: '/cancel',
    label: 'Anuluj zamówienie',
  },
  [OrderAction.VIEW_INVOICE]: {
    from: [OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.DELIVERED],
    to: OrderStatus.PAID, // Akcja bez zmiany stanu (idempotentna GET)
    allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
    method: 'GET',
    endpointSuffix: '/invoice',
    label: 'Pobierz fakturę',
  },
};

/**
 * Zwraca listę akcji dostępnych dla danego stanu zamówienia i roli użytkownika.
 */
export function getAvailableActions(
  currentStatus: OrderStatus,
  userRole: UserRole
): OrderAction[] {
  return (Object.keys(ORDER_TRANSITIONS) as OrderAction[]).filter((action) => {
    const rule = ORDER_TRANSITIONS[action];
    const isStatusAllowed = rule.from.includes(currentStatus);
    const isRoleAllowed = rule.allowedRoles.includes(userRole);
    return isStatusAllowed && isRoleAllowed;
  });
}

/**
 * Waliduje przejście i zwraca docelowy stan lub rzuca błąd (przydatne na Backendzie).
 */
export function getNextStatus(
  currentStatus: OrderStatus,
  action: OrderAction,
  userRole: UserRole
): OrderStatus {
  const rule = ORDER_TRANSITIONS[action];

  if (!rule) {
    throw new Error(`Nieznana akcja: ${action}`);
  }

  if (!rule.from.includes(currentStatus)) {
    throw new Error(
      `Akcja '${action}' jest niedozwolona w stanie '${currentStatus}'.`
    );
  }

  if (!rule.allowedRoles.includes(userRole)) {
    throw new Error(
      `Rola '${userRole}' nie ma uprawnień do wykonania akcji '${action}'.`
    );
  }

  return rule.to;
}
