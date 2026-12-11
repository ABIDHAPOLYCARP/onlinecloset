
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import products from "../data/products";
import { useShop } from "../context/ShopContext";

function ProductDetails() {
  const { id } = useParams();
  const product = products.find(item => item.id === Number(id));
  const { addToCart } = useShop();
  const [size, setSize] = useState("");

  if (!product) {
    return <section className="section">Product not found.</section>;
  }

  return (
    <section className="section details-layout">
      <img src={product.image} alt={product.name} />

      <div className="details-info">
        <span className="eyebrow">{product.category}</span>
        <h1>{product.name}</h1>

        <h2>KSh {product.price.toLocaleString()}</h2>

        <p>{product.description}</p>

        <h4>Select Size</h4>

        <div className="sizes">
          {product.sizes.map(s => (
            <button
              key={s}
              className={size === s ? "selected" : ""}
              onClick={() => setSize(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <button
          className="main-btn"
          disabled={!size}
          onClick={() => addToCart({ ...product, selectedSize: size })}
        >
          ADD TO SHOPPING BAG
        </button>

        <p>Complimentary packaging on selected orders.</p>
        <Link to="/shop">← Continue Shopping</Link>
      </div>
    </section>
  );
}

export default ProductDetails;
