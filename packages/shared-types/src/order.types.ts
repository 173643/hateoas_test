// packages/shared-types/src/order.types.ts
export enum OrderStatus {
  CREATED = 'CREATED',
  PAID = 'PAID',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  WAREHOUSE = 'WAREHOUSE',
  ADMIN = 'ADMIN',
}

export enum OrderAction {
  PAY = 'pay',
  SHIP = 'ship',
  DELIVER = 'deliver',
  CANCEL = 'cancel',
  REFUND = 'refund',
}

// Wspólna definicja reguł biznesowych
export const ORDER_TRANSITIONS: Record<
  OrderStatus,
  Partial<Record<OrderAction, { nextStatus: OrderStatus; allowedRoles: UserRole[] }>>
> = {
  [OrderStatus.CREATED]: {
    [OrderAction.PAY]: { nextStatus: OrderStatus.PAID, allowedRoles: [UserRole.CUSTOMER] },
    [OrderAction.CANCEL]: { nextStatus: OrderStatus.CANCELLED, allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] },
  },
  [OrderStatus.PAID]: {
    [OrderAction.SHIP]: { nextStatus: OrderStatus.SHIPPED, allowedRoles: [UserRole.WAREHOUSE] },
    [OrderAction.CANCEL]: { nextStatus: OrderStatus.CANCELLED, allowedRoles: [UserRole.ADMIN] },
  },
  [OrderStatus.SHIPPED]: {
    [OrderAction.DELIVER]: { nextStatus: OrderStatus.DELIVERED, allowedRoles: [UserRole.WAREHOUSE, UserRole.ADMIN] },
  },
  [OrderStatus.DELIVERED]: {},
  [OrderStatus.CANCELLED]: {},
};
