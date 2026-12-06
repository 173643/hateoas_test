export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HateoasLink {
  href: string;
  method?: HttpMethod; // Domyślnie GET, jeśli backend nie poda
  title?: string;      // Opcjonalna etykieta z serwera
}

export interface HateoasResource {
  _links: Record<string, HateoasLink>;
}

export interface OrderResource extends HateoasResource {
  id: string;
  customerName: string;
  amount: number;
  status: string; // Traktowane wyłącznie jako string do wyświetlenia
}
