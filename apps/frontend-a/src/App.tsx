import React, { useState, useEffect } from 'react';
import type { Order, OrderHateoas, UserRole, HateoasLink } from './types/order';

export function App() {
  const [apiMode, setApiMode] = useState<'REST_LVL_2' | 'HATEOAS_LVL_3'>('REST_LVL_2');
  const [userRole, setUserRole] = useState<UserRole>('CUSTOMER');
  const [ordersA, setOrdersA] = useState<Order[]>([]);
  const [ordersB, setOrdersB] = useState<OrderHateoas[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Pobieranie danych w zależności od wybranego wariantu eksperymentu
  const fetchOrders = async () => {
    setLoading(true);
    const endpoint = apiMode === 'REST_LVL_2' ? '/api/v1/orders' : '/api/v2/orders';
    
    try {
      const response = await fetch(endpoint, {
        headers: {
          'X-User-Role': userRole, // Symulacja autoryzacji na potrzeby eksperymentu
        },
      });
      const data = await response.json();
      
      if (apiMode === 'REST_LVL_2') {
        setOrdersA(data);
      } else {
        setOrdersB(data);
      }
    } catch (error) {
      console.error('Błąd pobierania zamówień:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [apiMode, userRole]);

  // ============================================================================
  // WARIANT A (Poziom 2 Richardsona) - Logika biznesowa zakodowana na sztywno
  // ============================================================================
  const handleActionVariantA = async (orderId: number, action: 'pay' | 'ship' | 'deliver' | 'cancel') => {
    // Frontend musi znać strukturę URL oraz metody HTTP dla każdej akcji
    const methodMap: Record<typeof action, string> = {
      pay: 'POST',
      ship: 'PATCH',
      deliver: 'PATCH',
      cancel: 'DELETE',
    };

    await fetch(`/api/v1/orders/${orderId}/${action}`, {
      method: methodMap[action],
      headers: { 'X-User-Role': userRole },
    });
    fetchOrders();
  };

  const renderVariantA = () => (
    <div>
      <h3>Wariant A: Poziom 2 Richardsona (Logika po stronie Frontendu)</h3>
      {ordersA.map((order) => (
        <div key={order.id} style={cardStyle}>
          <p>
            <strong>Zamówienie #{order.id}</strong> ({order.customerName}) - {order.totalAmount} PLN | Status: <strong>{order.status}</strong>
          </p>
          <div style={buttonGroupStyle}>
            {/* Frontend musi duplikować reguły biznesowe z backendu */}
            {order.status === 'CREATED' && userRole === 'CUSTOMER' && (
              <button onClick={() => handleActionVariantA(order.id, 'pay')}>Opłać</button>
            )}
            {order.status === 'PAID' && userRole === 'ADMIN' && (
              <button onClick={() => handleActionVariantA(order.id, 'ship')}>Wyślij</button>
            )}
            {order.status === 'SHIPPED' && userRole === 'ADMIN' && (
              <button onClick={() => handleActionVariantA(order.id, 'deliver')}>Dostarczono</button>
            )}
            {(order.status === 'CREATED' || order.status === 'PAID') && (
              <button onClick={() => handleActionVariantA(order.id, 'cancel')}>Anuluj</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  // ============================================================================
  // WARIANT B (Poziom 3 Richardsona) - Dynamiczne sterowanie przez HATEOAS
  // ============================================================================
  const handleActionVariantB = async (link: HateoasLink) => {
    // Frontend nie zna URL ani metody HTTP - wykonuje dokładnie to, co przysłał serwer
    await fetch(link.href, {
      method: link.method,
      headers: { 'X-User-Role': userRole },
    });
    fetchOrders();
  };

  const renderVariantB = () => (
    <div>
      <h3>Wariant B: Poziom 3 Richardsona (HATEOAS - Sterowanie przez Serwer)</h3>
      {ordersB.map((order) => (
        <div key={order.id} style={cardStyle}>
          <p>
            <strong>Zamówienie #{order.id}</strong> ({order.customerName}) - {order.totalAmount} PLN | Status: <strong>{order.status}</strong>
          </p>
          <div style={buttonGroupStyle}>
            {/* Frontend nie sprawdza statusu ani roli. Renderuje tylko dostępne akcje z _links */}
            {Object.entries(order._links).map(([rel, link]) => {
              if (rel === 'self') return null; // Pomijamy link do samego siebie
              return (
                <button key={rel} onClick={() => handleActionVariantB(link)}>
                  {link.label || rel.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Eksperyment badawczy: REST Level 2 vs HATEOAS</h2>
      
      {/* Panel kontrolny eksperymentu */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', padding: '15px', background: '#f4f4f4', borderRadius: '8px' }}>
        <div>
          <label><strong>Tryb API: </strong></label>
          <select value={apiMode} onChange={(e) => setApiMode(e.target.value as any)}>
            <option value="REST_LVL_2">Wariant A (Bez HATEOAS)</option>
            <option value="HATEOAS_LVL_3">Wariant B (Z HATEOAS)</option>
          </select>
        </div>

        <div>
          <label><strong>Rola użytkownika: </strong></label>
          <select value={userRole} onChange={(e) => setUserRole(e.target.value as UserRole)}>
            <option value="CUSTOMER">Klient (CUSTOMER)</option>
            <option value="ADMIN">Administrator (ADMIN)</option>
          </select>
        </div>
      </div>

      {loading ? <p>Ładowanie danych...</p> : apiMode === 'REST_LVL_2' ? renderVariantA() : renderVariantB()}
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  border: '1px solid #ccc',
  padding: '15px',
  marginBottom: '10px',
  borderRadius: '6px',
};

const buttonGroupStyle: React.CSSProperties = {
  display: 'flex',
  gap: '10px',
  marginTop: '10px',
};

export default App;
