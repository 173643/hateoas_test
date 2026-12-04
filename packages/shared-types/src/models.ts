import { OrderStatus } from './enums';

export interface OrderItemDto {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderDto {
  id: string;
  customerId: string;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItemDto[];
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface CreateOrderDto {
  items: Omit<OrderItemDto, 'id'>[];
}
