import { Link, Route, Routes, useLocation } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import AddTaskPage from "./pages/AddTaskPage";
import CalendarPage from "./pages/CalendarPage";
import SettingsPage from "./pages/SettingsPage";
import NotificationHandler from "./components/NotificationHandler";
import PermissionSetup from "./components/PermissionSetup";

const navItems = [
  { to: "/", label: "📊 Dashboard" },
  { to: "/add-task", label: "➕ Add Task" },
  { to: "/calendar", label: "📅 Calendar" },
  { to: "/settings", label: "⚙️ Settings" }
];

function App() {
  const location = useLocation();

  return (
    <>
      <NotificationHandler userId={1} />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 p-3 md:p-6 font-body">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-[260px_1fr]">
          {/* Sidebar */}
          <aside className="animate-slideInRight rounded-3xl bg-gradient-to-b from-white/95 to-white/90 p-6 shadow-2xl backdrop-blur-xl border border-white/20">
            <div className="space-y-2">
              <h1 className="font-heading text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600">
                ✨ Cshyan Task
              </h1>
              <p className="text-sm text-slate-600 font-medium">Never miss a reminder again</p>
            </div>
            <nav className="mt-8 flex flex-col gap-2 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`btn justify-start rounded-xl font-semibold transition-all duration-300 ${
                    location.pathname === item.to
                      ? "btn-primary shadow-lg shadow-indigo-500/30 text-white"
                      : "btn-ghost hover:bg-slate-100 text-slate-700"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-8 rounded-2xl bg-gradient-to-br from-indigo-100 to-blue-100 p-4 border border-indigo-200">
              <p className="text-xs text-slate-700 font-semibold">💡 Pro Tip:</p>
              <p className="text-xs text-slate-600 mt-1">Create tasks, enable reminders, and the app will automatically track them.</p>
            </div>
          </aside>

          {/* Main Content */}
          <main className="animate-fadeIn rounded-3xl bg-white/95 p-6 shadow-2xl backdrop-blur-xl border border-white/20 min-h-screen">
            <PermissionSetup />
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/add-task" element={<AddTaskPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </>
  );
}

export default App;
