import type { HateoasLink } from '../types/hateoas';

export async function executeHateoasAction<T>(
  link: HateoasLink,
  roleHeader: string = 'CUSTOMER', // Symulacja roli do eksperymentów
  body?: unknown
): Promise<T> {
  const method = link.method || 'GET';

  const response = await fetch(link.href, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': roleHeader, // Przekazanie roli użytkownika do NestJS
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Błąd HTTP: ${response.status}`);
  }

  return response.json();
}
