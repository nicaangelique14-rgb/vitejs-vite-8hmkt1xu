import { NavLink, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

export default function Sidebar() {
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut(auth);
    navigate('/login');
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark">N</span>
        <span className="brand-name">Nordholm</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="nav-item">
          Dashboard
        </NavLink>
        <NavLink to="/transfer" className="nav-item">
          Transfer
        </NavLink>
        <NavLink to="/transactions" className="nav-item">
          Transactions
        </NavLink>
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        Log out
      </button>

      <p className="sidebar-note">
        Demo bank for coursework — not a real financial institution.
      </p>
    </aside>
  );
}
