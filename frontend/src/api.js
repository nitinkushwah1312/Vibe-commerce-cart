import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:4000/api'
})

export const getProducts = () => api.get('/products').then(r => r.data)
export const getCart = () => api.get('/cart').then(r => r.data)
export const addToCart = (productId, qty) => api.post('/cart', { productId, qty }).then(r => r.data)
export const removeCartItem = (id) => api.delete(`/cart/${id}`).then(r => r.data)
export const checkout = (payload) => api.post('/checkout', payload).then(r => r.data)
