
import { useState } from "react";
import { useShop } from "../context/ShopContext";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function Checkout() {
    const { cart, cartTotal } = useShop();

    const [payment, setPayment] = useState("mpesa");
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [city, setCity] = useState("");
    const [address, setAddress] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handlePayment() {
        if (!phone.trim()) {
            setMessage("Please enter your M-Pesa phone number.");
            return;
        }

        if (Number(cartTotal) <= 0) {
            setMessage("Your order total is invalid.");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            const token = localStorage.getItem("access");

            const data = await apiRequest(
                "/mpesa/stk-push/",
                {
                    customer_name: fullName.trim(),
                    email: email.trim(),
                    phone_number: phone.trim(),
                    delivery_city: city.trim(),
                    delivery_address: address.trim(),

                    items: cart.map((item) => ({
                        product_id: item.id,
                        quantity: item.quantity
                    }))
                },
                token
            );

            setMessage(
                data.message ||
                "M-Pesa request sent. Check your phone and enter your PIN."
            );

        } catch (error) {
            console.error("Checkout error:", error);
            setMessage(
                error.message || "Unable to process your order."
            );
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (loading) return;

        if (payment === "mpesa") {
            await handlePayment();
        } else {
            setMessage(
                "Cash on Delivery is selected. Order processing must be confirmed by the store."
            );
        }
    }

    if (!cart || cart.length === 0) {
        return (
            <section className="section">
                <h2>Your shopping bag is empty.</h2>
                <Link to="/shop">Continue shopping</Link>
            </section>
        );
    }

    return (
        <section className="section checkout-page">
            <span className="eyebrow">ALMOST YOURS</span>

            <h1 className="page-heading">
                Secure Checkout
            </h1>

            <form
                className="checkout-form"
                onSubmit={handleSubmit}
            >
                <div>
                    <h2>Delivery Information</h2>

                    <input
                        type="text"
                        placeholder="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                    />

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="tel"
                        placeholder="M-Pesa Phone Number (07XXXXXXXX)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required={payment === "mpesa"}
                    />

                    <input
                        type="text"
                        placeholder="County / City"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                    />

                    <textarea
                        placeholder="Delivery Address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                    />

                    <h2>Payment Method</h2>

                    <label className="payment-option">
                        <input
                            type="radio"
                            name="payment"
                            value="mpesa"
                            checked={payment === "mpesa"}
                            onChange={(e) => {
                                setPayment(e.target.value);
                                setMessage("");
                            }}
                        />
                        M-Pesa
                    </label>

                    <label className="payment-option">
                        <input
                            type="radio"
                            name="payment"
                            value="cash"
                            checked={payment === "cash"}
                            onChange={(e) => {
                                setPayment(e.target.value);
                                setMessage("");
                            }}
                        />
                        Cash on Delivery
                    </label>
                </div>

                <aside className="summary">
                    <h2>Your Order</h2>

                    {cart.map((item) => (
                        <p key={item.id}>
                            {item.name} × {item.quantity}
                        </p>
                    ))}

                    <h3>
                        KSh {Number(cartTotal).toLocaleString()}
                    </h3>

                    {message && (
                        <p role="status" aria-live="polite">
                            {message}
                        </p>
                    )}

                    <button
                        className="main-btn"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "PROCESSING..."
                            : payment === "mpesa"
                                ? "PAY WITH M-PESA"
                                : "PLACE MY ORDER"}
                    </button>
                </aside>
            </form>
        </section>
    );
}

export default Checkout;
