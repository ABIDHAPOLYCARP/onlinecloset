
import { useState } from "react";
import products from "../data/products";
import ProductCard from "../components/ProductCard";

function Shop({ category }) {
  const [sort, setSort] = useState("default");

  let filtered = category
    ? products.filter(item => item.category === category)
    : [...products];

  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  }

  if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  return (
    <section className="section shop-page">
      <span className="eyebrow">SUE COLLECTION</span>

      <h1>{category || "Shop All Products"}</h1>

      <div className="shop-toolbar">
        <p>{filtered.length} beautiful pieces</p>

        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
        >
          <option value="default">Featured</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
      </div>

      <div className="product-grid">
        {filtered.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p>No products available in this category yet.</p>
      )}
    </section>
  );
}

export default Shop;
