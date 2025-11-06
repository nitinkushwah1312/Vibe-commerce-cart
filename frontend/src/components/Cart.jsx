export default function Cart({ cart, onUpdate, onRemove, onCheckout }) {
  const { items, total } = cart
  return (
    <div className="cart">
      <h2>Your Cart</h2>
      {items.length === 0 && <p className="muted">Cart is empty</p>}
      {items.map(it => (
        <div key={it.id} className="cart-row">
          <img src={it.image} alt={it.name} />
          <div className="cart-info">
            <div className="cart-title">{it.name}</div>
            <div className="cart-sub">${it.price.toFixed(2)} ×</div>
          </div>
          <div className="cart-qty">
            <input type="number" min="1" value={it.qty}
              onChange={(e) => onUpdate(it.productId, parseInt(e.target.value || '1', 10))} />
          </div>
          <div className="cart-line">${it.lineTotal.toFixed(2)}</div>
          <button className="link" onClick={() => onRemove(it.id)}>Remove</button>
        </div>
      ))}
      <div className="cart-total">
        <span>Total</span>
        <strong>${total.toFixed(2)}</strong>
      </div>
      <button className="btn primary" disabled={items.length === 0} onClick={onCheckout}>Checkout</button>
    </div>
  )
}
