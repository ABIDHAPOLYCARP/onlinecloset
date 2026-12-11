
import { Link, NavLink } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  User
} from "lucide-react";

import { useShop } from "../context/ShopContext";

function Navbar() {
  const { cartCount, wishlist } = useShop();

  return (
    <>
      
<div className="announcement">
  <div className="announcement-track">
    <span>DELIVERY COUNTRYWIDE AT  A FEE✦</span>
    <span>WHOLESALE MINIMUM 6 PIECES PER DESIGN ✦</span>
    <span>DELIVERY COUNTRYWIDE AT  A FEE ✦</span>
    <span> WHOLESALE MINIMUM 6 PIECES PER DESIGN✦</span>
  </div>
</div>


      <header className="navbar">
        <Link to="/" className="brand">
          SUE COLLECTION <span>WOMAN</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shop">Shop All</NavLink>
          <NavLink to="/dresses">Dresses</NavLink>
          <NavLink to="/tops">Tops</NavLink>
          <NavLink to="/shoes">Shoes</NavLink>
          <NavLink to="/bags">Bags</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>

        <div className="nav-icons">
          <button aria-label="Search">
            <Search />
          </button>

          <Link to="/wishlist" aria-label="Wishlist">
            <Heart />
            <small>{wishlist.length}</small>
          </Link>

          <Link to="/login" aria-label="Account">
            <User />
          </Link>

          <Link to="/cart" className="bag-icon">
            <ShoppingBag />
            <span>{cartCount}</span>
          </Link>
        </div>
      </header>
    </>
  );
}

export default Navbar;
