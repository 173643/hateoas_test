import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { OrderModule } from './order/order.module';


@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: join(process.cwd(), 'data', 'orders.sqlite'),
      autoLoadEntities: true,
      synchronize: true, // Automatycznie tworzy tabele na podstawie encji (idealne do badań/prototypu)
    }),
    OrderModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}