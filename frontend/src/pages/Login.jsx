
import { Link } from "react-router-dom";

function Login() {
  return (
    <section className="auth-section">
      <form className="auth-box" onSubmit={e => e.preventDefault()}>
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Sign In</h1>

        <input type="email" placeholder="Email Address" required />
        <input type="password" placeholder="Password" required />

        <button className="main-btn">LOGIN</button>

        <p>New to SUE COLLECTION?</p>
        <Link to="/register">Create an account</Link>
      </form>
    </section>
  );
}

export default Login;
