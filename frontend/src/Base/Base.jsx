import { Link, Outlet, useNavigate } from 'react-router-dom';
import './base.css';

export default function Base(props) {
  const loginStatus = props.loginStatus;
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();

  const handleLogOut = async () => {
    const token = localStorage.getItem('token');

    try {
      if (token) {
        await fetch('http://127.0.0.1:8000/api/logout/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`, // Required by IsAuthenticated & TokenAuthentication
          },
        });
      }
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      navigate('/');
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* TOP-BAR SECTION */}
      
        <header className="top-bar">
          <div className="d-flex align-items-center gap-3">
            <Link to="/viewproducts" className="brand-badge text-decoration-none">
              IMASS
            </Link>
            <span className="brand-subtitle d-none d-md-inline">
              Inventory Management & Sales System
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            {localStorage.getItem('username') && (
              <span className="user-greeting d-none d-sm-inline">
                <i className="bi bi-person-circle me-1"></i>
                {localStorage.getItem('username')}
              </span>
            )}
            <button className="logout-button" onClick={handleLogOut}>
              <i className="bi bi-box-arrow-right me-1"></i> Log Out
            </button>
          </div>
        </header>


      {/* SIDE-BAR SECTION */}
      <div className="container-fluid flex-grow-1 px-0">
        <div className="row g-0 h-100">
          <aside className="col-12 col-md-3 col-lg-2 side-bar border-bottom border-md-bottom-0">
            <ul className="side-bar-list d-flex flex-row flex-wrap flex-md-column">
              <li className="sidebar-li"><i className="bi bi-bar-chart-line"></i><Link to="/Dashboard">Dashboard</Link></li>
              <li className="sidebar-li"><i className="bi bi-box"></i><Link to="/viewproducts">Products</Link></li>
              <li className="sidebar-li"><i className="bi bi-layers"></i><Link to="/categories">Categories</Link></li>
              <li className="sidebar-li"><i className="bi bi-cart"></i><Link to="/pos">POS</Link></li>
              <li className="sidebar-li"><i className="bi bi-stopwatch"></i><Link to="/saleshistory">Sales History</Link></li>
              <li className="sidebar-li"><i className="bi bi-activity"></i><Link to="/reports">Reports</Link></li>
              <li className="sidebar-li"><i className="bi bi-truck"></i><Link to="/suppliers">Suppliers</Link></li>
              <li className="sidebar-li"><i className="bi bi-gear"></i><Link to="/settings">Settings</Link></li>
            </ul>
          </aside>

          {/* MAIN PAGE CONTENT */}
          <main className="col-12 col-md-9 col-lg-10 p-4">
            <Outlet />
          </main>
        </div>
      </div>

      {/* FOOTER SECTION */}
      <div className="footer">
        <p>IMASS: Inventory Management And Sales System:</p>
        <p>&copy; {currentYear} All rights reserved.</p>
      </div>
    </div>
  );
}
