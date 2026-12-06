export type OrderStatus = 'CREATED' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type UserRole = 'CUSTOMER' | 'ADMIN';

// Wariant A: Czyste dane zasobu (Poziom 2 Richardsona)
export interface Order {
  id: number;
  customerName: string;
  totalAmount: number;
  status: OrderStatus;
}

// Struktura pojedynczego linku HATEOAS
export interface HateoasLink {
  href: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  label?: string; // Opcjonalna etykieta dla UI
}

// Wariant B: Zasób wzbogacony o hipermedia (Poziom 3 Richardsona)
export interface OrderHateoas extends Order {
  _links: Record<string, HateoasLink>;
}
