import { OrderAction } from './enums';
import { OrderDto } from './models';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HateoasLink {
  href: string;
  method: HttpMethod;
  /** Opcjonalna etykieta do wyświetlenia na przycisku UI lub klucz tłumaczenia */
  title?: string;
}

export type OrderLinks = Partial<Record<OrderAction | 'self', HateoasLink>>;

/**
 * Zasób zwracany przez API w Wariancie B (Poziom 3 Richardsona)
 */
export interface HateoasOrderDto extends OrderDto {
  _links: OrderLinks;
}
