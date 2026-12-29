import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCTS, formatPrice } from '../lib/mockData.js';

export default function CartPanel({
  cart,
  currency,
  open,
  onOpenChange,
  onUpdateQty,
  onRemove,
  onClear,
  onCheckout,
}) {
  const enriched = cart
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      if (!product) return null;
      return { ...item, product };
    })
    .filter(Boolean);

  const totalQty = enriched.reduce((s, i) => s + i.qty, 0);
  const subtotalInr = enriched.reduce(
    (s, i) => s + (i.product.priceInr || Math.round((i.product.priceUsd || 0) * 84)) * i.qty,
    0
  );

  if (!open) {
    if (totalQty === 0) return null;
    return (
      <button
        type="button"
        className="cart-fab"
        aria-label={`Open cart (${totalQty} items)`}
        onClick={() => onOpenChange(true)}
      >
        <ShoppingBag size={18} />
        <span>{totalQty}</span>
        <span className="cart-fab-sep">•</span>
        <span>{formatPrice(subtotalInr, currency)}</span>
      </button>
    );
  }

  return (
    <section className="cart-dialog" role="dialog" aria-label="Shopping cart">
      <div className="cart-head">
        <div className="cart-head-title">
          <ShoppingBag size={17} />
          <h3>Your Cart</h3>
          <span className="cart-head-count">{totalQty}</span>
        </div>
        <button
          type="button"
          className="cart-close-btn"
          aria-label="Close cart"
          onClick={() => onOpenChange(false)}
        >
          <X size={16} />
        </button>
      </div>

      {enriched.length === 0 ? (
        <div className="cart-empty">
          <ShoppingBag size={28} strokeWidth={1.5} />
          <p>Your cart is empty.</p>
          <span>Add handcrafted pieces to see them here.</span>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {enriched.map(({ product, qty }) => (
              <div className="cart-item" key={product.id}>
                <img src={product.image} alt={product.title} className="cart-item-img" />
                <div className="cart-item-info">
                  <div className="cart-item-title">{product.title}</div>
                  <div className="cart-item-meta">{product.place} · {formatPrice(product, currency)}</div>
                  <div className="cart-item-controls">
                    <div className="cart-qty">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => onUpdateQty(product.id, qty - 1)}
                      >
                        <Minus size={12} />
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => onUpdateQty(product.id, qty + 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-remove-btn"
                      aria-label={`Remove ${product.title}`}
                      onClick={() => onRemove(product.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-foot">
            <div className="cart-subtotal-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotalInr, currency)}</strong>
            </div>
            <p className="cart-ship-note">Insured shipping & QR Origin Passports included.</p>
            <div className="cart-foot-actions">
              <button type="button" className="cart-clear-btn" onClick={onClear}>
                Clear
              </button>
              <button type="button" className="pill-btn solid cart-checkout-btn" onClick={() => onCheckout(subtotalInr, totalQty)}>
                Proceed to Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
