let razorpayScriptPromise = null;

export function loadRazorpayScript() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export function openRazorpayCheckout(options) {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.Razorpay) {
      reject(new Error('Razorpay checkout SDK failed to load.'));
      return;
    }

    let settled = false;
    const rzp = new window.Razorpay({
      ...options,
      handler: (response) => {
        if (settled) return;
        settled = true;
        resolve(response);
      },
      modal: {
        ...(options.modal || {}),
        ondismiss: () => {
          if (settled) return;
          settled = true;
          const cancelErr = new Error('Payment cancelled by user.');
          cancelErr.code = 'PAYMENT_CANCELLED';
          reject(cancelErr);
        },
      },
    });

    rzp.on('payment.failed', (resp) => {
      if (settled) return;
      settled = true;
      const err = new Error(
        resp?.error?.description || resp?.error?.reason || 'Payment failed. Please try again.'
      );
      err.code = 'PAYMENT_FAILED';
      err.details = resp?.error;
      reject(err);
    });

    rzp.open();
  });
}
