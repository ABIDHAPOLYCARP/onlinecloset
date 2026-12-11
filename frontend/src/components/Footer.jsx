

import { Link } from "react-router-dom";


function Footer() {
  return (
    <footer className="footer">

      <div className="footer-brand">
        <h2>SUE COLLECTION</h2>
        <p>Elegance. Confidence. Individuality.</p>
      </div>

       <div className="footer-column">
        <h3>Connect With Us</h3>

       

        
      </div>

      <div className="footer-column">
        <h3>Explore</h3>
        <Link to="/shop">Shop All</Link>
        <Link to="/dresses">Dresses</Link>
        <Link to="/shoes">Shoes</Link>
        <Link to="/bags">Bags</Link>
      </div>

      <div className="footer-column">
        <h3>Customer Care</h3>
        <Link to="/contact">Contact Us</Link>
        <Link to="/about">Our Story</Link>
        <Link to="/login">My Account</Link>
      </div>

    
      <div className="footer-bottom">
        © {new Date().getFullYear()} SUE COLLECTION. All Rights Reserved.
      </div>

    </footer>
  );
}

export default Footer;
