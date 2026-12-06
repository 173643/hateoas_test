import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  async create(customerName: string, totalAmount: number): Promise<Order> {
    const order = this.orderRepository.create({ customerName, totalAmount });
    return this.orderRepository.save(order);
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOneBy({ id });
    if (!order) throw new NotFoundException('Zamówienie nie istnieje');
    return order;
  }

  // Zmiana stanu z walidacją biznesową
  async transition(id: string, targetStatus: OrderStatus, userRole: string): Promise<Order> {
    const order = await this.findOne(id);

    if (targetStatus === OrderStatus.PAID && order.status === OrderStatus.CREATED) {
      order.status = OrderStatus.PAID;
    } else if (targetStatus === OrderStatus.SHIPPED && order.status === OrderStatus.PAID && userRole === 'ADMIN') {
      order.status = OrderStatus.SHIPPED;
    } else if (targetStatus === OrderStatus.CANCELLED && [OrderStatus.CREATED, OrderStatus.PAID].includes(order.status)) {
      order.status = OrderStatus.CANCELLED;
    } else {
      throw new BadRequestException(`Niedozwolona zmiana stanu z ${order.status} na ${targetStatus} dla roli ${userRole}`);
    }

    return this.orderRepository.save(order);
  }

  // Logika HATEOAS dla Wariantu B (zależna od stanu i uprawnień)
  buildHateoasResponse(order: Order, userRole: string) {
    const links: Record<string, { href: string; method: string }> = {
      self: { href: `/api/v2/orders/${order.id}`, method: 'GET' },
    };

    if (order.status === OrderStatus.CREATED) {
      links.pay = { href: `/api/v2/orders/${order.id}/pay`, method: 'POST' };
      links.cancel = { href: `/api/v2/orders/${order.id}/cancel`, method: 'POST' };
    }

    if (order.status === OrderStatus.PAID) {
      links.cancel = { href: `/api/v2/orders/${order.id}/cancel`, method: 'POST' };
      if (userRole === 'ADMIN') {
        links.ship = { href: `/api/v2/orders/${order.id}/ship`, method: 'POST' };
      }
    }

    return { ...order, _links: links };
  }
}
