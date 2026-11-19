import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';

export default function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-column">
        <Topbar />
        <main className="main-content"><Outlet /></main>
        <footer className="app-footer"><span>© 2026 CampusFind</span><span>Made for the campus community <span className="footer-heart">♥</span></span></footer>
      </div>
    </div>
  );
}
