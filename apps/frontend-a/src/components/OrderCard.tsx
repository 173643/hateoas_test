import React, { useState } from 'react';
import type { OrderResource, HateoasLink } from '../types/hateoas';
import { executeHateoasAction } from '../api/hateoasClient';
import { ACTION_PRESENTATION, IGNORED_RELATIONS } from '../config/actionRegistry';

interface OrderCardProps {
  order: OrderResource;
  currentRole: string;
  onOrderUpdated: (updatedOrder: OrderResource) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  currentRole,
  onOrderUpdated,
}) => {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Filtrowanie linków, aby wyciągnąć tylko akcje modyfikujące stan
  const availableActions = Object.entries(order._links || {}).filter(
    ([rel]) => !IGNORED_RELATIONS.has(rel)
  );

  const handleActionClick = async (rel: string, link: HateoasLink) => {
    setLoadingAction(rel);
    setError(null);
    try {
      // Backend po wykonaniu akcji zwraca zaktualizowany zasób z NOWYM zestawem _links
      const updatedOrder = await executeHateoasAction<OrderResource>(link, currentRole);
      onOrderUpdated(updatedOrder);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <div style={{ border: '1px solid #ccc', padding: '16px', marginBottom: '12px', borderRadius: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h3>Zamówienie #{order.id}</h3>
        <span>Status: <strong>{order.status}</strong></span>
      </div>
      <p>Klient: {order.customerName} | Kwota: {order.amount} PLN</p>

      {error && <p style={{ color: 'red', fontSize: '0.9em' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
        {availableActions.length === 0 ? (
          <span style={{ color: '#666', fontStyle: 'italic' }}>
            Brak dostępnych operacji dla tego stanu i roli.
          </span>
        ) : (
          availableActions.map(([rel, link]) => {
            const uiConfig = ACTION_PRESENTATION[rel] || {
              label: link.title || rel.toUpperCase(), // Fallback dla nieznanych akcji z backendu
              variant: 'neutral',
            };

            return (
              <button
                key={rel}
                disabled={loadingAction !== null}
                onClick={() => handleActionClick(rel, link)}
                style={{
                  padding: '8px 12px',
                  cursor: 'pointer',
                  backgroundColor: uiConfig.variant === 'danger' ? '#dc3545' : '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                }}
              >
                {loadingAction === rel ? 'Przetwarzanie...' : uiConfig.label}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
