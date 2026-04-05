import { NavLink, Route, Routes } from "react-router-dom";
import AdminPage from "./pages/AdminPage";
import BoardPage from "./pages/BoardPage";
import BoardWritePage from "./pages/BoardWritePage";
import DashboardPage from "./pages/DashboardPage";
import FactoryDetailPage from "./pages/FactoryDetailPage";
import HomePage from "./pages/HomePage";
import NoticeDetailPage from "./pages/NoticeDetailPage";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Smart Factory Platform</p>
          <h1>Factory Operations Service</h1>
        </div>
        <nav className="topnav">
          <NavLink to="/" end className="nav-dashboard">
            Dashboard
          </NavLink>
          <NavLink to="/board" className="nav-board">
            전사 게시판
          </NavLink>
          <NavLink to="/admin" className="nav-admin">
            관리자 페이지
          </NavLink>
        </nav>
      </header>

      <main className="page-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/factory/:id" element={<FactoryDetailPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/board" element={<BoardPage />} />
          <Route path="/board/write" element={<BoardWritePage />} />
          <Route path="/board/:id" element={<NoticeDetailPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}
