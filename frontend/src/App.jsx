import { useEffect, useState } from 'react'
import Header from './components/Header'
import ProductGrid from './components/ProductGrid'
import Cart from './components/Cart'
import CheckoutModal from './components/CheckoutModal'
import { getProducts, getCart, addToCart, removeCartItem, checkout } from './api'

export default function App() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState({ items: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [checkingOut, setCheckingOut] = useState(false)
  const [receipt, setReceipt] = useState(null)

  async function refresh() {
    try {
      setLoading(true)
      const [p, c] = await Promise.all([getProducts(), getCart()])
      setProducts(p)
      setCart(c)
    } catch (e) {
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  const handleAdd = async (productId, qty) => {
    try {
      const updated = await addToCart(productId, qty)
      setCart(updated)
    } catch (e) { setError(e.response?.data?.error || 'Add failed') }
  }

  const handleUpdate = async (productId, qty) => {
    try {
      const updated = await addToCart(productId, qty)
      setCart(updated)
    } catch (e) { setError(e.response?.data?.error || 'Update failed') }
  }

  const handleRemove = async (id) => {
    try {
      const updated = await removeCartItem(id)
      setCart(updated)
    } catch (e) { setError(e.response?.data?.error || 'Remove failed') }
  }

  const openCheckout = () => { setCheckingOut(true); setReceipt(null) }
  const closeCheckout = () => { setCheckingOut(false); setReceipt(null) }

  const handleCheckout = async ({ name, email }) => {
    try {
      const { receipt } = await checkout({ name, email })
      setReceipt(receipt)
      await refresh()
    } catch (e) {
      setError(e.response?.data?.error || 'Checkout failed')
    }
  }

  return (
    <div className="container">
      <Header />
      {error && <div className="toast" onClick={() => setError('')}>{error} (click to dismiss)</div>}
      {loading ? (
        <div className="loading">Loading…</div>
      ) : (
        <div className="layout">
          <main>
            <h2>Products</h2>
            <ProductGrid products={products} onAdd={handleAdd} />
          </main>
          <aside>
            <Cart cart={cart} onUpdate={handleUpdate} onRemove={handleRemove} onCheckout={openCheckout} />
          </aside>
        </div>
      )}
      <CheckoutModal open={checkingOut} onClose={closeCheckout} onSubmit={handleCheckout} receipt={receipt} />
    </div>
  )
}
