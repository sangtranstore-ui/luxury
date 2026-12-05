import { db } from './firebase-config.js';
import { doc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const REVENUE_COLLECTION = 'fashion_revenue_ledger';

function formatDateKeys(timestampMs = Date.now()) {
  const d = new Date(timestampMs);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return {
    dateKey: `${year}-${month}-${day}`,
    monthKey: `${year}-${month}`
  };
}

export async function syncRevenueOnOrderStatus(order, nextStatus) {
  if (!order?.id) return;
  const ledgerRef = doc(db, REVENUE_COLLECTION, order.id);

  if (nextStatus === 'done') {
    const completedAt = Date.now();
    const { dateKey, monthKey } = formatDateKeys(completedAt);
    const items = Array.isArray(order.items) ? order.items : [];
    const itemsCount = items.reduce((sum, item) => sum + Number(item.qty || 0), 0);

    await setDoc(ledgerRef, {
      orderId: order.id,
      orderCode: `#${String(order.id).slice(0, 8).toUpperCase()}`,
      customerName: order.customerName || '',
      phone: order.phone || '',
      amount: Number(order.totalAmount || 0),
      paymentMethod: order.paymentMethod || 'COD',
      itemsCount,
      itemsSummary: items.map((i) => `${i.name} x${i.qty}`).join(', '),
      orderCreatedAt: Number(order.createdAt || completedAt),
      completedAt,
      dateKey,
      monthKey
    }, { merge: true });
  } else {
    await deleteDoc(ledgerRef);
  }
}