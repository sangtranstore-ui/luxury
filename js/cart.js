const CART_KEY = 'luxury_store_cart_v1';

const Cart = {
  get() {
    try {
      const data = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    this.updateBadge();
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: items }));
  },

  add(product, variant = '', color = '', qty = 1, finalPrice = null) {
    const cleanQty = Math.max(1, parseInt(qty, 10) || 1);
    const price = finalPrice !== null && finalPrice !== undefined
      ? Number(finalPrice)
      : Number(product.basePrice || 0);

    const safeVariant = String(variant || '').trim();
    const safeColor = String(color || '').trim();
    const itemKey = `${product.id || product.code || product.name}__${safeVariant}__${safeColor}`;

    const items = this.get();
    const existing = items.find((item) => item.itemKey === itemKey);

    if (existing) {
      existing.qty += cleanQty;
      existing.price = price;
    } else {
      items.push({
        itemKey,
        id: product.id || '',
        code: product.code || '',
        name: product.name || 'Sản phẩm',
        image: Array.isArray(product.images) && product.images.length ? product.images[0] : '',
        variant: safeVariant,
        color: safeColor,
        price,
        qty: cleanQty
      });
    }

    this.save(items);
    this.showToast(`Đã thêm "${product.name}" vào giỏ hàng`);
  },

  updateQty(itemKey, delta) {
    const items = this.get();
    const idx = items.findIndex((item) => item.itemKey === itemKey);
    if (idx === -1) return;

    items[idx].qty += Number(delta || 0);
    if (items[idx].qty <= 0) {
      items.splice(idx, 1);
    }
    this.save(items);
  },

  setQty(itemKey, newQty) {
    const qty = parseInt(newQty, 10);
    const items = this.get();
    const idx = items.findIndex((item) => item.itemKey === itemKey);
    if (idx === -1) return;

    if (!Number.isFinite(qty) || qty <= 0) {
      items.splice(idx, 1);
    } else {
      items[idx].qty = qty;
    }
    this.save(items);
  },

  remove(itemKey) {
    const items = this.get().filter((item) => item.itemKey !== itemKey);
    this.save(items);
  },

  clear() {
    localStorage.removeItem(CART_KEY);
    this.updateBadge();
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: [] }));
  },

  getTotal() {
    return this.get().reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  },

  getCount() {
    return this.get().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  },

  updateBadge() {
    const count = this.getCount();
    const badges = document.querySelectorAll('.cart-badge, .cart-count');
    badges.forEach((el) => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  },

  showToast(message) {
    let toast = document.getElementById('cart-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cart-toast';
      toast.className = 'cart-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }
};

window.Cart = Cart;
document.addEventListener('DOMContentLoaded', () => Cart.updateBadge());