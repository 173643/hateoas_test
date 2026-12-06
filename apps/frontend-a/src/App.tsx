import React, { useEffect, useState } from 'react';
import type { OrderResource } from './types/hateoas';
import { executeHateoasAction } from './api/hateoasClient';
import { OrderCard } from './components/OrderCard';

// JEDYNY zahardkodowany URL w całym frontendzie
const ENTRY_POINT_URL = 'http://localhost:3000/api/orders';

export function App() {
  const [orders, setOrders] = useState<OrderResource[]>([]);
  const [role, setRole] = useState<string>('CUSTOMER');
  const [loading, setLoading] = useState<boolean>(false);

  const fetchOrders = async (selectedRole: string) => {
    setLoading(true);
    try {
      const data = await executeHateoasAction<OrderResource[]>(
        { href: ENTRY_POINT_URL, method: 'GET' },
        selectedRole
      );
      setOrders(data);
    } catch (e) {
      console.error('Błąd pobierania listy zamówień', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(role);
  }, [role]);

  const handleOrderUpdated = (updatedOrder: OrderResource) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
    );
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif', lineHeight: '1.5'  }}>
      <h1>Zarządzanie Zamówieniami <br/> (Wariant B - HATEOAS)</h1>

      <div style={{ marginBottom: '20px', padding: '10px', background: '#f4f4f4' }}>
        <label>
          Rola użytkownika:{' '}
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="CUSTOMER">Klient (CUSTOMER)</option>
            <option value="WAREHOUSE">Magazynier (WAREHOUSE)</option>
            <option value="ADMIN">Administrator (ADMIN)</option>
          </select>
        </label>
      </div>

      {loading ? (
        <p>Ładowanie zasobów...</p>
      ) : (
        orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            currentRole={role}
            onOrderUpdated={handleOrderUpdated}
          />
        ))
      )}



    </div>
  );
}

export default App;
