import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const activeStyle = ({ isActive }) => ({
  fontWeight: isActive ? 700 : 500,
  color: isActive ? '#2563eb' : '#1f2937'
});

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container">
        <Link to="/" style={{ fontWeight: 700, fontSize: '1.2rem' }}>
          Food Ordering
        </Link>
        <nav className="nav-links">
          <NavLink to="/restaurants" style={activeStyle}>
            Restaurants
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin/restaurants" style={activeStyle}>
              Admin
            </NavLink>
          )}
          {user && user.role !== 'admin' && (
            <>
              <NavLink to="/orders" style={activeStyle}>
                My Orders
              </NavLink>
              <NavLink to="/profile" style={activeStyle}>
                Profile
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/profile" style={activeStyle}>
              Profile
            </NavLink>
          )}
        </nav>
        <div>
          {user ? (
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <NavLink to="/login" style={activeStyle}>
              Login
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
