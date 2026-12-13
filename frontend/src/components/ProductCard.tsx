import { isValidGuid } from '../services/dashboardApi'
import type { BankingProduct } from '../services/dashboardData'
import Icon from './Icon'
import './ProductCard.css'

interface ProductCardProps {
  product: BankingProduct
  isApplying: boolean
  isSubmitting: boolean
  onApply: (product: BankingProduct) => void
}

function ProductCard({
  product,
  isApplying,
  isSubmitting,
  onApply,
}: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-card__top">
        <span className="product-card__icon">
          <Icon name="products" size={21} />
        </span>
        <span className="product-card__tag">{product.productType}</span>
      </div>
      <h3>{product.name}</h3>
      <p className="product-card__description">{product.description}</p>
      <button
        className="product-card__action"
        type="button"
        disabled={isSubmitting || !isValidGuid(product.id)}
        aria-label={
          isApplying
            ? `Submitting an application for ${product.name}`
            : `Apply now for ${product.name}`
        }
        onClick={() => onApply(product)}
      >
        {isApplying ? 'Submitting…' : 'Apply now'}
        {!isApplying && <Icon name="arrow-right" size={16} />}
      </button>
    </article>
  )
}

export default ProductCard
