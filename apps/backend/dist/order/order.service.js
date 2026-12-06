"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("./order.entity");
let OrderService = class OrderService {
    orderRepository;
    constructor(orderRepository) {
        this.orderRepository = orderRepository;
    }
    async create(customerName, totalAmount) {
        const order = this.orderRepository.create({ customerName, totalAmount });
        return this.orderRepository.save(order);
    }
    async findOne(id) {
        const order = await this.orderRepository.findOneBy({ id });
        if (!order)
            throw new common_1.NotFoundException('Zamówienie nie istnieje');
        return order;
    }
    async transition(id, targetStatus, userRole) {
        const order = await this.findOne(id);
        if (targetStatus === order_entity_1.OrderStatus.PAID && order.status === order_entity_1.OrderStatus.CREATED) {
            order.status = order_entity_1.OrderStatus.PAID;
        }
        else if (targetStatus === order_entity_1.OrderStatus.SHIPPED && order.status === order_entity_1.OrderStatus.PAID && userRole === 'ADMIN') {
            order.status = order_entity_1.OrderStatus.SHIPPED;
        }
        else if (targetStatus === order_entity_1.OrderStatus.CANCELLED && [order_entity_1.OrderStatus.CREATED, order_entity_1.OrderStatus.PAID].includes(order.status)) {
            order.status = order_entity_1.OrderStatus.CANCELLED;
        }
        else {
            throw new common_1.BadRequestException(`Niedozwolona zmiana stanu z ${order.status} na ${targetStatus} dla roli ${userRole}`);
        }
        return this.orderRepository.save(order);
    }
    buildHateoasResponse(order, userRole) {
        const links = {
            self: { href: `/api/v2/orders/${order.id}`, method: 'GET' },
        };
        if (order.status === order_entity_1.OrderStatus.CREATED) {
            links.pay = { href: `/api/v2/orders/${order.id}/pay`, method: 'POST' };
            links.cancel = { href: `/api/v2/orders/${order.id}/cancel`, method: 'POST' };
        }
        if (order.status === order_entity_1.OrderStatus.PAID) {
            links.cancel = { href: `/api/v2/orders/${order.id}/cancel`, method: 'POST' };
            if (userRole === 'ADMIN') {
                links.ship = { href: `/api/v2/orders/${order.id}/ship`, method: 'POST' };
            }
        }
        return { ...order, _links: links };
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], OrderService);
//# sourceMappingURL=order.service.js.map