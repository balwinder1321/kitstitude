import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/ui/BrandLogo';
import {
  LayoutDashboard, ScanLine, BookOpen, Code, BarChart3, User, LifeBuoy,
  LogOut, Menu, X
} from 'lucide-react';

const navItems = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/attendance', label: 'Attendance', icon: ScanLine },
  { to: '/student/aptitude', label: 'Assessments', icon: BookOpen },
  { to: '/student/coding', label: 'Coding Arena', icon: Code },
  { to: '/student/performance', label: 'Performance', icon: BarChart3 },
  { to: '/student/profile', label: 'Profile', icon: User },
  { to: '/student/support', label: 'Support & Help', icon: LifeBuoy },
];

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const studentName = user?.profile?.fullName || 'Student';
  const studentInitial = (studentName[0] || 'S').toUpperCase();
  const rollNumber = user?.rollNumber || '';
  const branch = user?.profile?.branch || 'CSE';
  const year = user?.profile?.year || 2;
  const batchStr = `${branch} • Year ${year}`;

  const photoUrl = user?.profile?.photoPath
    ? (user.profile.photoPath.startsWith('http') || user.profile.photoPath.startsWith('/uploads')
        ? user.profile.photoPath
        : `/uploads/${user.profile.photoPath.split(/[/\\]/).pop()}`)
    : null;

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex antialiased text-[#172018] selection:bg-olive-100 selection:text-olive-900">
      {/* 1. DESKTOP LEFT SIDEBAR (Width: 256px, Clean, Minimal, KITS Identity) */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-white border-r border-[#E5E9E4] sticky top-0 h-screen z-30 flex-shrink-0 overflow-hidden">
        {/* Top Logo */}
        <div className="h-20 px-6 flex items-center border-b border-[#E5E9E4] flex-shrink-0">
          <BrandLogo size="sm" to="/student/dashboard" />
        </div>

        {/* Navigation List */}
        <div className="flex-1 py-6 px-3.5 overflow-y-auto space-y-1">
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#69716A]">
            Menu
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                  isActive
                    ? 'bg-[#EEF3EA] text-[#1E3015] font-bold shadow-2xs border border-[#DFE8D9]'
                    : 'text-[#69716A] hover:bg-[#F5F6F3] hover:text-[#172018]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={`w-4.5 h-4.5 flex-shrink-0 transition-colors ${
                      isActive ? 'text-[#3D5A2B]' : 'text-[#69716A] group-hover:text-[#172018]'
                    }`}
                  />
                  <span className="text-sm tracking-tight">{item.label}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#3D5A2B]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Bottom Student Profile Card */}
        <div className="p-3.5 border-t border-[#E5E9E4] bg-[#F7F8F5]/60 flex-shrink-0">
          <div className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white border border-[#E5E9E4] shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#EEF3EA] border border-[#DFE8D9] text-[#2E4420] flex items-center justify-center font-bold text-sm flex-shrink-0 overflow-hidden">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={studentName}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                  />
                ) : (
                  studentInitial
                )}
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-bold text-[#172018] truncate">
                  {studentName}
                </p>
                <p className="text-[11px] text-[#69716A] truncate mt-0.5 font-medium">
                  {rollNumber ? `${rollNumber} • ` : ''}{batchStr}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-[#69716A] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN APPLICATION WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        {/* Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E9E4] px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-[#69716A] hover:text-[#172018] hover:bg-surface-dim transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <BrandLogo size="sm" to="/student/dashboard" />
          </div>

          <div className="flex items-center gap-2">
            <NavLink
              to="/student/profile"
              className="w-9 h-9 rounded-lg bg-[#EEF3EA] border border-[#DFE8D9] text-[#2E4420] flex items-center justify-center font-bold text-xs overflow-hidden"
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={studentName}
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              ) : (
                studentInitial
              )}
            </NavLink>
          </div>
        </header>

        {/* Mobile Slide Drawer Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-xs animate-fade-in"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <aside className="relative w-72 max-w-[80vw] bg-white h-full shadow-2xl z-10 flex flex-col animate-slide-up">
              <div className="p-4 border-b border-[#E5E9E4] flex items-center justify-between bg-surface-canvas/60">
                <BrandLogo size="sm" to="/student/dashboard" />
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-[#69716A] hover:text-[#172018]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 flex-1 overflow-y-auto space-y-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                        isActive
                          ? 'bg-[#3D5A2B] text-white shadow-xs'
                          : 'text-[#69716A] hover:bg-[#F5F6F3] hover:text-[#172018]'
                      }`
                    }
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>

              <div className="p-4 border-t border-[#E5E9E4] bg-surface-canvas/60">
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area - 90-94% width, max 1440px */}
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 xl:p-10 pb-28 lg:pb-16 max-w-[1440px] mx-auto min-w-0">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E9E4] px-2 py-2 shadow-lg">
          <div className="flex items-center justify-around max-w-md mx-auto">
            {[
              { to: '/student/dashboard', label: 'Home', icon: LayoutDashboard },
              { to: '/student/attendance', label: 'Attendance', icon: ScanLine },
              { to: '/student/aptitude', label: 'Tests', icon: BookOpen },
              { to: '/student/coding', label: 'Coding', icon: Code },
              { to: '/student/profile', label: 'Profile', icon: User },
            ].map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to !== '/student/dashboard' && location.pathname.startsWith(item.to));
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 ${
                    isActive ? 'text-[#2E4420] font-bold' : 'text-[#69716A] hover:text-[#172018]'
                  }`}
                >
                  <item.icon
                    className={`w-5 h-5 mb-0.5 ${
                      isActive ? 'stroke-[2.5px] text-[#3D5A2B]' : 'stroke-[1.8px]'
                    }`}
                  />
                  <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
