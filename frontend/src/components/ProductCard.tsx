import type { BankingProduct } from '../services/dashboardData'
import Icon from './Icon'
import './ProductCard.css'

interface ProductCardProps {
  product: BankingProduct
}

function ProductCard({ product }: ProductCardProps) {
  const icon = product.kind === 'savings' ? 'savings' : 'loan'

  return (
    <article className={`product-card product-card--${product.kind}`}>
      <div className="product-card__top">
        <span className="product-card__icon">
          <Icon name={icon} size={21} />
        </span>
        <span className="product-card__tag">PERSONAL</span>
      </div>
      <h3>{product.name}</h3>
      <p className="product-card__description">{product.description}</p>
      <div className="product-card__detail">
        <span className="product-card__detail-dot" />
        {product.detail}
      </div>
      <button
        className="product-card__action"
        type="button"
        disabled
        aria-label={`Apply now for ${product.name}; application flow coming soon`}
        title="Application flow coming soon."
      >
        Apply now <Icon name="arrow-right" size={16} />
      </button>
      <span className="product-card__coming-soon">Applications coming soon</span>
    </article>
  )
}

export default ProductCard
