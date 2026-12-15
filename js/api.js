/* Requests to the server (server/app.js) */

export async function fetchProducts() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Returns the order number, or throws an Error with a message to show the customer. */
export async function sendOrder(order) {
  let res;
  let body = null;
  try {
    res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    body = await res.json();
  } catch {
    // Offline, or the answer was not JSON: handled below.
  }
  if (!res?.ok || !body?.id) {
    throw new Error(body?.error || 'Buyurtma yuborilmadi. Internetni tekshirib, qayta urinib ko‘ring.');
  }
  return body.id;
}
