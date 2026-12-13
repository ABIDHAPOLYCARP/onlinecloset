
import { useState } from "react";
import { Link } from "react-router-dom";

function Register() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: ""
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      alert("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/store/register/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      alert("Account created successfully!");
      window.location.href = "/login";

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section">
      <form className="auth-box" onSubmit={handleSubmit}>
        <span className="eyebrow">JOIN OUR WORLD</span>
        <h1>Create Account</h1>

        <input
          placeholder="Full Name"
          required
          value={form.full_name}
          onChange={e => setForm({
            ...form, full_name: e.target.value
          })}
        />

        <input
          type="email"
          placeholder="Email Address"
          required
          value={form.email}
          onChange={e => setForm({
            ...form, email: e.target.value
          })}
        />

        <input
          type="tel"
          placeholder="Phone Number"
          required
          value={form.phone}
          onChange={e => setForm({
            ...form, phone: e.target.value
          })}
        />

        <input
          type="password"
          placeholder="Password"
          required
          value={form.password}
          onChange={e => setForm({
            ...form, password: e.target.value
          })}
        />

        <input
          type="password"
          placeholder="Confirm Password"
          required
          value={form.confirm_password}
          onChange={e => setForm({
            ...form, confirm_password: e.target.value
          })}
        />

        <button className="main-btn" type="submit" disabled={loading}>
          {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
        </button>

        <p>Already registered?</p>
        <Link to="/login">Sign In</Link>
      </form>
    </section>
  );
}

export default Register;
