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
  VIEW_INVOICE = 'view-invoice',
}
