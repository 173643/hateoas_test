interface ActionPresentation {
  label: string;
  variant: 'primary' | 'danger' | 'neutral';
}

export const ACTION_PRESENTATION: Record<string, ActionPresentation> = {
  pay: { label: 'Opłać zamówienie', variant: 'primary' },
  ship: { label: 'Wyślij paczkę', variant: 'primary' },
  deliver: { label: 'Potwierdź odbiór', variant: 'primary' },
  cancel: { label: 'Anuluj zamówienie', variant: 'danger' },
};

// Relacje nawigacyjne, których nie chcemy renderować jako przyciski akcji
export const IGNORED_RELATIONS = new Set(['self', 'collection']);
