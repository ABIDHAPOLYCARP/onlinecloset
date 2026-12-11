
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useShop } from "../context/ShopContext";


function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useShop();

  const saved = wishlist.some(
    item => item.id === product.id
  );

  return (
    <article className="product-card">
      <div className="product-photo">
        <Link to={`/product/${product.id}`}>
          <img src={product.image} alt={product.name} />
        </Link>

        {product.oldPrice && (
          <span className="sale-tag">SALE</span>
        )}

        <button
          className={`wishlist-btn ${saved ? "saved" : ""}`}
          onClick={() => toggleWishlist(product)}
          aria-label="Add to wishlist"
        >
          <Heart fill={saved ? "currentColor" : "none"} />
        </button>

        <button
          className="quick-add"
          onClick={() => addToCart(product)}
        >
          ADD TO BAG +
        </button>
      </div>

      <div className="product-description">
        <span>{product.category}</span>
        <Link to={`/product/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        <div className="price">
          <strong>KSh {product.price.toLocaleString()}</strong>
          {product.oldPrice && (
            <del>KSh {product.oldPrice.toLocaleString()}</del>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
