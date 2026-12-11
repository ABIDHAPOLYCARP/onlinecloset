
import { Link } from "react-router-dom";

function Register() {
  return (
    <section className="auth-section">
      <form className="auth-box" onSubmit={e => e.preventDefault()}>
        <span className="eyebrow">JOIN OUR WORLD</span>
        <h1>Create Account</h1>

        <input placeholder="Full Name" required />
        <input type="email" placeholder="Email Address" required />
        <input type="tel" placeholder="Phone Number" required />
        <input type="password" placeholder="Password" required />
        <input type="password" placeholder="Confirm Password" required />

        <button className="main-btn">CREATE ACCOUNT</button>

        <p>Already registered?</p>
        <Link to="/login">Sign In</Link>
      </form>
    </section>
  );
}

export default Register;
