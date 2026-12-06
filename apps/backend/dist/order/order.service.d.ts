import { Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
export declare class OrderService {
    private readonly orderRepository;
    constructor(orderRepository: Repository<Order>);
    create(customerName: string, totalAmount: number): Promise<Order>;
    findOne(id: string): Promise<Order>;
    transition(id: string, targetStatus: OrderStatus, userRole: string): Promise<Order>;
    buildHateoasResponse(order: Order, userRole: string): {
        _links: Record<string, {
            href: string;
            method: string;
        }>;
        id: string;
        customerName: string;
        totalAmount: number;
        status: OrderStatus;
    };
}
