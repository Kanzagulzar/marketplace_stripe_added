import { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';

export default function VendorPaymentForm({ onPaid }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [paymentElementReady, setPaymentElementReady] = useState(false);
  const [paymentLoadError, setPaymentLoadError] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !paymentElementReady) return;

    setProcessing(true);
    setError('');

    try {
      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required'
      });

      if (confirmError) {
        setError(confirmError.message || 'Payment failed');
        return;
      }

      // requires_capture means the card is authorized and funds are held — correct for escrow
      if (paymentIntent && (paymentIntent.status === 'requires_capture' || paymentIntent.status === 'succeeded')) {
        await onPaid();
        return;
      }
      setError('Payment did not complete');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement
        onReady={() => {
          setPaymentElementReady(true);
          setPaymentLoadError('');
        }}
        onLoadError={(event) => {
          setPaymentLoadError(event.error.message || 'The secure payment form could not be loaded.');
        }}
      />
      {paymentLoadError && (
        <p style={{ fontSize: 12, color: '#c0392b', marginTop: 8 }}>
          {paymentLoadError} Check that the client publishable key and server Stripe key belong to the same Stripe account, then restart checkout.
        </p>
      )}
      {error && <p style={{ fontSize: 12, color: '#c0392b', marginTop: 8 }}>{error}</p>}
      <button type="submit" disabled={!stripe || !elements || !paymentElementReady || Boolean(paymentLoadError) || processing} style={{ padding: '8px 16px', fontSize: 13, marginTop: 10 }}>
        {processing ? 'Processing...' : paymentLoadError ? 'Payment form unavailable' : paymentElementReady ? 'Pay' : 'Loading payment form...'}
      </button>
    </form>
  );
}
