export declare enum OrderStatus {
    CREATED = "CREATED",
    PAID = "PAID",
    SHIPPED = "SHIPPED",
    DELIVERED = "DELIVERED",
    CANCELLED = "CANCELLED"
}
export declare class Order {
    id: string;
    customerName: string;
    totalAmount: number;
    status: OrderStatus;
}
