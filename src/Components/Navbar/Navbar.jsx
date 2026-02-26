import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearAuth } from "../../Store/authSlice";
import { logout } from "../../Services/auth";
import "./Navbar.css";

export function Navbar() {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const isAuth = useSelector((state) => state.auth.isAuthenticated);
  const isAdmin = useSelector((state) => state.auth.isAdmin);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    dispatch(clearAuth());
    setIsAdminOpen(false);
    navigate("/login");
  };

  return (
    <nav className="main-nav">
      <div className="main-nav-left">
        <Link to="/">Accueil</Link>

        {isAdmin && (
          <div className="admin-menu">
            <button
              type="button"
              className="admin-menu-button"
              aria-expanded={isAdminOpen}
              aria-controls="admin-submenu"
              onClick={() => setIsAdminOpen((previous) => !previous)}
            >
              Admin
            </button>

            {isAdminOpen && (
              <div id="admin-submenu" className="admin-submenu" role="menu">
                <Link role="menuitem" to="/admin/conference" onClick={() => setIsAdminOpen(false)}>
                  Conference
                </Link>
                <Link role="menuitem" to="/admin/users" onClick={() => setIsAdminOpen(false)}>
                  Users
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="main-nav-right">
        {isAuth ? (
          <button type="button" className="nav-auth-button" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <Link className="nav-auth-button" to="/login">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
