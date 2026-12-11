
import { useState } from "react";
import { useShop } from "../context/ShopContext";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";




function Checkout() {
    const { cart, cartTotal } = useShop();

    const [payment, setPayment] = useState("mpesa");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    // Handle M-Pesa payment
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
                    phone_number: phone.trim(),
                    amount: Number(cartTotal),
                },
                token
            );

            setMessage(
                data.message ||
                "M-Pesa request sent successfully! Check your phone and enter your PIN."
            );

        } catch (error) {
            console.error("M-Pesa error:", error);
            setMessage(error.message || "Unable to initiate M-Pesa payment.");

        } finally {
            setLoading(false);
        }
    }

    // Handle checkout submission
    async function handleSubmit(e) {
        e.preventDefault();

        if (payment === "mpesa") {
            await handlePayment();
        } else {
            setMessage(
                "Cash on Delivery selected. Your order is ready for processing."
            );
        }
    }

    // Empty shopping cart
    if (!cart || !cart.length) {
        return (
            <section className="section">
                <h2>Your shopping bag is empty.</h2>

                <Link to="/shop">
                    Continue shopping
                </Link>
            </section>
        );
    }

    return (
        <section className="section checkout-page">

            <span className="eyebrow">
                ALMOST YOURS
            </span>

            <h1 className="page-heading">
                Secure Checkout
            </h1>

            <form
                className="checkout-form"
                onSubmit={handleSubmit}
            >

                {/* DELIVERY INFORMATION */}

                <div>

                    <h2>Delivery Information</h2>

                    <input
                        type="text"
                        placeholder="Full Name"
                        required
                    />

                    <input
                        type="email"
                        placeholder="Email Address"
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
                        required
                    />

                    <textarea
                        placeholder="Delivery Address"
                        required
                    />

                    {/* PAYMENT METHOD */}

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

                {/* ORDER SUMMARY */}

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
