import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const { pathname } = useLocation();

  const linkClass = (path) =>
    `px-4 py-2 rounded-md ${
      pathname === path
        ? "bg-blue-600 text-white"
        : "bg-gray-200 text-gray-800 hover:bg-gray-300"
    }`;

  return (
    <nav
      style={{
        display: "flex",
        gap: "1rem",
        padding: "1rem",
        background: "#f8f8f8",
        borderBottom: "1px solid #ddd",
        marginBottom: "20px",
      }}
    >
      <Link className={linkClass("/checkout")} to="/checkout">
        Customer Checkout
      </Link>

      <Link className={linkClass("/vendor-dashboard")} to="/vendor-dashboard">
        Vendor Dashboard
      </Link>
    </nav>
  );
}
