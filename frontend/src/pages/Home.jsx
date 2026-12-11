
import { Link } from "react-router-dom";
import products from "../data/products";
import ProductCard from "../components/ProductCard";

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span>THE ART OF MODERN FEMININITY</span>

          <h1>
            Elegance is
            <br />
            always in style.
          </h1>

          <p>
            Discover beautifully curated fashion
            designed for confident, modern women.
          </p>

          <Link to="/shop" className="main-btn">
            EXPLORE COLLECTION
          </Link>
        </div>
      </section>

      <section className="categories section">
        <div className="section-title">
          <span>DISCOVER YOUR STYLE</span>
          <h2>Shop By Category</h2>
        </div>

        <div className="category-grid">
          <Link to="/dresses" className="category dresses">
            <h3>Dresses</h3>
            <span>Explore Collection →</span>
          </Link>

          <Link to="/tops" className="category tops">
            <h3>Tops & Blouses</h3>
            <span>Explore Collection →</span>
          </Link>

          <Link to="/shoes" className="category shoes">
            <h3>Shoes</h3>
            <span>Explore Collection →</span>
          </Link>

          <Link to="/bags" className="category bags">
            <h3>Bags</h3>
            <span>Explore Collection →</span>
          </Link>
        </div>
      </section>

      <section className="section arrivals">
        <div className="section-title">
          <span>FRESH FROM THE BOUTIQUE</span>
          <h2>New Arrivals</h2>
          <p>Beautiful pieces. Timeless appeal.</p>
        </div>

        <div className="product-grid">
          {products.slice(0, 4).map(product => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>

        <div className="center-btn">
          <Link to="/shop" className="outline-btn">
            VIEW ALL PRODUCTS
          </Link>
        </div>
      </section>

      <section className="promo">
        <div>
          <span>THE NEW SEASON EDIT</span>
          <h2>Dress beautifully.<br />Feel unstoppable.</h2>
          <Link to="/shop" className="main-btn">
            SHOP NOW
          </Link>
        </div>
      </section>

      <section className="benefits section">
        <div>
          <h3>✧ Quality Fashion</h3>
          <p>Beautifully selected styles.</p>
        </div>
        <div>
          <h3>✧ Secure Shopping</h3>
          <p>A convenient shopping experience.</p>
        </div>
        <div>
          <h3>✧ Easy Delivery</h3>
          <p>Shop from wherever you are.</p>
        </div>
      </section>
    </>
  );
}

export default Home;
