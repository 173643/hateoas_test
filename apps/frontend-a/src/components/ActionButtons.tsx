import React, { useState } from 'react';
import type { HateoasLink } from '../types/hateoas';
import { getActionConfig } from '../config/actionRegistry';
import { executeHateoasAction } from '../api/hateoasClient';

interface ActionButtonsProps {
  links: Record<string, HateoasLink>;
  onActionSuccess: (updatedResource: any) => void;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  links,
  onActionSuccess,
}) => {
  const [loadingRel, setLoadingRel] = useState<string | null>(null);

  // Filtrujemy 'self', ponieważ to link do pobrania samego zasobu, a nie akcja zmiany stanu
  const availableActions = Object.entries(links).filter(([rel]) => rel !== 'self');

  if (availableActions.length === 0) {
    return <span className="text-muted">Brak dostępnych akcji dla tego stanu</span>;
  }

  const handleActionClick = async (rel: string, link: HateoasLink) => {
    try {
      setLoadingRel(rel);
      const result = await executeHateoasAction(link);
      onActionSuccess(result);
    } catch (error) {
      alert('Nie udało się wykonać operacji');
    } finally {
      setLoadingRel(null);
    }
  };

  return (
    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
      {availableActions.map(([rel, link]) => {
        const config = getActionConfig(rel, link.title);
        const isLoading = loadingRel === rel;

        return (
          <button
            key={rel}
            onClick={() => handleActionClick(rel, link)}
            disabled={loadingRel !== null}
            className={`btn btn-${config.variant}`}
          >
            {isLoading ? 'Przetwarzanie...' : config.label}
          </button>
        );
      })}
    </div>
  );
};
