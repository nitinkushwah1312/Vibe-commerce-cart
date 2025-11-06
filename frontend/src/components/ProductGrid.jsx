export default function ProductGrid({ products, onAdd }) {
  return (
    <div className="grid">
      {products.map(p => (
        <div key={p.id} className="card">
          <img src={p.image} alt={p.name} />
          <div className="card-body">
            <div className="title-row">
              <h3>{p.name}</h3>
              <span className="price">${p.price.toFixed(2)}</span>
            </div>
            <div className="qty-row">
              <button onClick={() => onAdd(p.id, 1)} className="btn">Add to Cart</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
