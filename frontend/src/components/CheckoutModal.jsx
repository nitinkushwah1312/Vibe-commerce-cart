import { useState } from 'react'

export default function CheckoutModal({ open, onClose, onSubmit, receipt }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  if (!open) return null

  return (
    <div className="modal-overlay">
      <div className="modal">
        {!receipt ? (
          <>
            <h3>Checkout</h3>
            <label>Name<input value={name} onChange={e => setName(e.target.value)} placeholder="Jane Doe" /></label>
            <label>Email<input value={email} onChange={e => setEmail(e.target.value)} placeholder="jane@example.com" /></label>
            <div className="modal-actions">
              <button className="btn" onClick={onClose}>Cancel</button>
              <button className="btn primary" onClick={() => onSubmit({ name, email })}>Pay (mock)</button>
            </div>
          </>
        ) : (
          <>
            <h3>Receipt</h3>
            <p><strong>Order:</strong> {receipt.orderId}</p>
            <p><strong>When:</strong> {new Date(receipt.timestamp).toLocaleString()}</p>
            <p><strong>Name:</strong> {receipt.name}</p>
            <p><strong>Email:</strong> {receipt.email}</p>
            <div className="receipt-items">
              {receipt.items.map((it) => (
                <div key={it.productId} className="receipt-row">
                  <span>{it.name} × {it.qty}</span>
                  <span>${(it.price * it.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="receipt-total">
              <span>Total</span>
              <strong>${receipt.total.toFixed(2)}</strong>
            </div>
            <div className="modal-actions">
              <button className="btn primary" onClick={onClose}>Close</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
