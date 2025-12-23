import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createOrder } from '../api/orders.js';
import { useAuth } from '../hooks/useAuth.jsx';

const paymentMethods = [
  {
    id: 'card',
    name: 'Card',
    label: 'Credit or Debit Card',
    helper: 'Pay securely using a saved or new card.'
  },
  {
    id: 'upi',
    name: 'UPI',
    label: 'UPI Apps',
    helper: 'Approve the request in your UPI app to complete payment.'
  },
  {
    id: 'cod',
    name: 'Cash on Delivery',
    label: 'Cash on Delivery',
    helper: 'Pay with cash to the delivery partner.'
  }
];

const formatCurrency = (value) => `$${value.toFixed(2)}`;

const Payment = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user } = useAuth();
  const [selectedMethod, setSelectedMethod] = useState(paymentMethods[0].id);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const hasContext = Boolean(
    state &&
      Array.isArray(state.items) &&
      state.items.length > 0 &&
      state.restaurant?.id &&
      typeof state.total === 'number'
  );

  useEffect(() => {
    if (!hasContext) {
      navigate('/restaurants', { replace: true });
    }
  }, [hasContext, navigate]);

  const currentMethod = useMemo(
    () => paymentMethods.find((method) => method.id === selectedMethod) ?? paymentMethods[0],
    [selectedMethod]
  );

  if (!user || !hasContext) {
    return null;
  }

  const confirmPayment = async () => {
    try {
      setProcessing(true);
      setError('');
      await createOrder({
        userId: user.id,
        restaurantId: state.restaurant.id,
        items: state.items,
        totalAmount: state.total,
        paymentMethod: selectedMethod
      });
      navigate('/orders', {
        replace: true,
        state: {
          message: 'Payment successful! Your order is on the way.'
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to confirm payment.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <section className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem', display: 'grid', gap: '2rem' }}>
      <div>
        <p style={{ textTransform: 'uppercase', letterSpacing: '0.18em', fontSize: '0.75rem', color: '#2563eb', margin: 0 }}>Checkout</p>
        <h1 style={{ margin: '0.4rem 0 0', color: '#0f172a' }}>Complete your order at {state.restaurant.name}</h1>
        <p style={{ margin: '0.6rem 0 0', color: '#64748b' }}>Select a payment method to finish placing this order.</p>
      </div>

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 340px)' }}>
        <div
          className="card"
          style={{
            padding: '2rem',
            borderRadius: '24px',
            display: 'grid',
            gap: '1.2rem',
            background: '#fff',
            boxShadow: '0 20px 40px -36px rgba(15, 23, 42, 0.18)'
          }}
        >
          <h2 style={{ margin: 0, color: '#0f172a' }}>Payment method</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {paymentMethods.map((method) => {
              const active = selectedMethod === method.id;
              return (
                <label
                  key={method.id}
                  style={{
                    border: `1px solid ${active ? '#2563eb' : '#e2e8f0'}`,
                    borderRadius: '16px',
                    padding: '1rem',
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'flex-start',
                    background: active ? 'rgba(37, 99, 235, 0.08)' : '#f8fafc',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={method.id}
                    checked={active}
                    onChange={() => setSelectedMethod(method.id)}
                    style={{ width: '1.2rem', height: '1.2rem', marginTop: '0.3rem' }}
                  />
                  <div style={{ display: 'grid', gap: '0.3rem' }}>
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>{method.label}</span>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{method.helper}</span>
                  </div>
                </label>
              );
            })}
          </div>
          <div
            style={{
              marginTop: '0.5rem',
              padding: '0.9rem 1.1rem',
              border: '1px dashed #bfdbfe',
              borderRadius: '14px',
              background: '#eff6ff',
              color: '#1d4ed8',
              fontSize: '0.85rem'
            }}
          >
            {currentMethod.name} selected — we will confirm payment before sending your order to the restaurant.
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '1.8rem',
            borderRadius: '24px',
            display: 'grid',
            gap: '1rem',
            background: '#fff',
            alignSelf: 'flex-start'
          }}
        >
          <h3 style={{ margin: 0, color: '#0f172a' }}>Review & confirm</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.6rem' }}>
            {state.items.map((item) => (
              <li key={item.menuItemId} style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatCurrency(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <hr style={{ width: '100%', borderColor: '#e2e8f0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>Total payable</span>
            <span>{formatCurrency(state.total)}</span>
          </div>
          <div style={{ display: 'grid', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={confirmPayment}
              disabled={processing}
              style={{
                padding: '0.75rem 1.2rem',
                borderRadius: '12px',
                border: 'none',
                background: '#2563eb',
                color: '#fff',
                fontWeight: 600,
                cursor: processing ? 'wait' : 'pointer'
              }}
            >
              {processing ? 'Confirming payment…' : `Confirm payment (${currentMethod.name})`}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={processing}
              style={{
                padding: '0.65rem 1.1rem',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                background: '#fff',
                color: '#2563eb',
                fontWeight: 500,
                cursor: processing ? 'not-allowed' : 'pointer'
              }}
            >
              Modify order
            </button>
          </div>
          {error && (
            <div style={{ borderRadius: '12px', padding: '0.9rem 1rem', background: '#fef2f2', color: '#b91c1c' }}>{error}</div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Payment;
