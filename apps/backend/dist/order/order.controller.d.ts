import { OrderService } from './order.service';
import { OrderStatus } from './order.entity';
export declare class OrderController {
    private readonly orderService;
    constructor(orderService: OrderService);
    createV1(dto: {
        customerName: string;
        totalAmount: number;
    }): Promise<import("./order.entity").Order>;
    getV1(id: string): Promise<import("./order.entity").Order>;
    payV1(id: string, role?: string): Promise<import("./order.entity").Order>;
    getV2(id: string, role?: string): Promise<{
        _links: Record<string, {
            href: string;
            method: string;
        }>;
        id: string;
        customerName: string;
        totalAmount: number;
        status: OrderStatus;
    }>;
    payV2(id: string, role?: string): Promise<{
        _links: Record<string, {
            href: string;
            method: string;
        }>;
        id: string;
        customerName: string;
        totalAmount: number;
        status: OrderStatus;
    }>;
}
