//import { PrismaClient } from '@prisma/client';
//import { PrismaCient } from './../../node_modules/@prisma/client'
import { PrismaClient } from '../generated/prisma/client.ts'

import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { env } from "prisma/config";

const adapter = new PrismaBetterSqlite3({
  url: env("DATABASE_URL"),
});

const prisma = new PrismaClient( {adapter} );

async function main() {
    const client = await prisma.user.create({
        data: { email: 'test1@prisma.io', name: 'Zagłoba', role: 'CUSTOMER'},
    });
   
    const warehouse = await prisma.user.create({
        data: { email: 'test2@prisma.io', name: 'Wolodyjowski', role: 'WAREHOUSE'},
    });
   
    const admin = await prisma.user.create({
        data: { email: 'test3@prisma.io', name: 'Skrzetuski', role: 'ADMIN'},
    });

    const state = ['CREATED', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;

    for (let i = 0; i < state.length; i++) {
        await prisma.order.create({
            data: {
                totalAmount: (i+1) * 150.0,
                status: state[i],
                userId: client.id
            },
        })

    }
}

main()
    .catch((e) => console.error(e))
    .finally(async () => await prisma.$disconnect())

