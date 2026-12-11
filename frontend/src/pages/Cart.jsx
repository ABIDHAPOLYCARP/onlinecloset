
import { Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";

function Cart() {
  const {
    cart,
    cartTotal,
    removeFromCart,
    updateQuantity
  } = useShop();

  return (
    <section className="section">
      <span className="eyebrow">YOUR SELECTION</span>
      <h1 className="page-heading">Shopping Bag</h1>

      {cart.length === 0 ? (
        <div className="empty-state">
          <h2>Your bag is waiting for something beautiful.</h2>
          <Link to="/shop" className="main-btn">
            DISCOVER FASHION
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div>
            {cart.map(item => (
              <div className="cart-item" key={`${item.id}-${item.selectedSize || ""}`}>
                <img src={item.image} alt={item.name} />

                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p>Size: {item.selectedSize || "One Size"}</p>
                  <strong>KSh {item.price.toLocaleString()}</strong>

                  <div className="quantity">
                    <button onClick={() =>
                      updateQuantity(item.id, item.quantity - 1)
                    }>-</button>

                    <span>{item.quantity}</span>

                    <button onClick={() =>
                      updateQuantity(item.id, item.quantity + 1)
                    }>+</button>
                  </div>

                  <button
                    className="remove"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="summary">
            <h2>Order Summary</h2>
            <p>Subtotal: KSh {cartTotal.toLocaleString()}</p>
            <p>Delivery: Calculated at checkout</p>
            <h3>Total: KSh {cartTotal.toLocaleString()}</h3>

            <Link to="/checkout" className="main-btn">
              PROCEED TO CHECKOUT
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}

export default Cart;
