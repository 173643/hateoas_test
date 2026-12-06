import { Controller, Get, Post, Param, Body, Headers } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderStatus } from './order.entity';

@Controller()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // --- WARIANT A: Poziom 2 Richardsona (czyste dane) ---
  @Post('v1/orders')
  createV1(@Body() dto: { customerName: string; totalAmount: number }) {
    return this.orderService.create(dto.customerName, dto.totalAmount);
  }

  @Get('v1/orders/:id')
  getV1(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Post('v1/orders/:id/pay')
  payV1(@Param('id') id: string, @Headers('x-user-role') role = 'USER') {
    return this.orderService.transition(id, OrderStatus.PAID, role);
  }

  // --- WARIANT B: Poziom 3 Richardsona (dane + akcje HATEOAS) ---
  @Get('v2/orders/:id')
  async getV2(@Param('id') id: string, @Headers('x-user-role') role = 'USER') {
    const order = await this.orderService.findOne(id);
    return this.orderService.buildHateoasResponse(order, role);
  }

  @Post('v2/orders/:id/pay')
  async payV2(@Param('id') id: string, @Headers('x-user-role') role = 'USER') {
    const order = await this.orderService.transition(id, OrderStatus.PAID, role);
    return this.orderService.buildHateoasResponse(order, role);
  }
}
