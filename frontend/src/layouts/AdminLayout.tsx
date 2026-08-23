import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/ui/BrandLogo';
import {
  LayoutDashboard, Users, ScanLine, BookOpen, HelpCircle,
  Shield, LogOut, Menu, X, ChevronRight, UserCheck
} from 'lucide-react';

interface NavGroup {
  groupName: string;
  items: {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const navGroups: NavGroup[] = [
  {
    groupName: 'OVERVIEW',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    groupName: 'STUDENT MANAGEMENT',
    items: [
      { to: '/admin/activation-requests', label: 'Activation Requests', icon: UserCheck },
      { to: '/admin/students', label: 'Student Directory', icon: Users },
      { to: '/admin/attendance', label: 'Attendance Monitor', icon: ScanLine },
    ],
  },
  {
    groupName: 'ACADEMICS',
    items: [
      { to: '/admin/assessments', label: 'Assessments & Tests', icon: BookOpen },
    ],
  },
  {
    groupName: 'OPERATIONS',
    items: [
      { to: '/admin/support', label: 'Support & Grievances', icon: HelpCircle },
      { to: '/admin/audit-logs', label: 'Security & Audit Logs', icon: Shield },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const adminEmail = user?.email || 'superadmin@kits.ac.in';
  const adminRoleLabel = (user?.role || 'SUPER_ADMIN').replace(/_/g, ' ');

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex flex-col antialiased text-[#172018] selection:bg-olive-100 selection:text-olive-900">
      {/* 1. TOP EXECUTIVE HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E9E4] shadow-[0_1px_4px_rgba(0,0,0,0.02)]">
        <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-18 w-full max-w-[1500px] mx-auto">
          {/* Left: Mobile Toggle & Brand */}
          <div className="flex items-center gap-3.5">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-[#69716A] hover:text-[#172018] hover:bg-[#F5F6F3] transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-3">
              <BrandLogo size="md" to="/admin/dashboard" />
              <span className="hidden sm:inline-block px-2.5 py-0.5 bg-[#EEF3EA] text-[#2E4420] rounded-md text-[10px] font-extrabold uppercase tracking-widest border border-[#DFE8D9]">
                Admin Console
              </span>
            </div>
          </div>

          {/* Right: Admin Identity & Sign Out */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-xs sm:text-sm font-bold text-[#172018] truncate max-w-[200px]">
                {adminEmail}
              </p>
              <p className="text-[10px] text-[#3D5A2B] font-extrabold tracking-wide uppercase mt-0.5">
                {adminRoleLabel}
              </p>
            </div>

            <div className="w-9 h-9 bg-[#EEF3EA] text-[#2E4420] rounded-xl flex items-center justify-center font-bold text-sm shadow-2xs border border-[#DFE8D9]">
              <Shield className="w-4.5 h-4.5 text-[#3D5A2B]" />
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-[#69716A] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN APPLICATION WRAPPER */}
      <div className="flex-1 flex w-full max-w-[1500px] mx-auto">
        {/* Desktop Sidebar (Width: 256px, Clean, Grouped, KITS Identity) */}
        <aside className="hidden lg:flex flex-col w-64 min-h-[calc(100vh-4.5rem)] bg-white border-r border-[#E5E9E4] sticky top-18 h-[calc(100vh-4.5rem)] flex-shrink-0 overflow-y-auto">
          <nav className="flex-1 py-6 px-3.5 space-y-6">
            {navGroups.map((group) => (
              <div key={group.groupName} className="space-y-1">
                <p className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-[#69716A]">
                  {group.groupName}
                </p>
                {group.items.map((item) => (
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
                          className={`w-4 h-4 flex-shrink-0 transition-colors ${
                            isActive ? 'text-[#3D5A2B]' : 'text-[#69716A] group-hover:text-[#172018]'
                          }`}
                        />
                        <span className="tracking-tight">{item.label}</span>
                        {isActive && (
                          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#3D5A2B]" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          {/* Sidebar Bottom Status */}
          <div className="p-3.5 border-t border-[#E5E9E4] bg-[#F7F8F5]/60 flex-shrink-0">
            <div className="p-2.5 rounded-xl bg-white border border-[#E5E9E4] shadow-2xs flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-[#172018]">Engine Active</span>
              </div>
              <span className="text-[10px] font-bold text-[#69716A]">v2.4</span>
            </div>
          </div>
        </aside>

        {/* Mobile Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setIsMobileMenuOpen(false)} />
            <aside className="relative w-72 bg-white h-full shadow-2xl z-10 flex flex-col p-4">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E9E4] mb-4">
                <BrandLogo size="sm" to="/admin/dashboard" />
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-[#69716A] hover:text-[#172018]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto space-y-5">
                {navGroups.map((group) => (
                  <div key={group.groupName} className="space-y-1">
                    <p className="px-3 pb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#69716A]">
                      {group.groupName}
                    </p>
                    {group.items.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                            isActive
                              ? 'bg-[#EEF3EA] text-[#1E3015] font-bold border border-[#DFE8D9]'
                              : 'text-[#69716A] hover:bg-[#F5F6F3]'
                          }`
                        }
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-50" />
                      </NavLink>
                    ))}
                  </div>
                ))}
              </nav>

              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors mt-auto pt-4 border-t border-[#E5E9E4]"
              >
                <LogOut className="w-4 h-4" />
                <span>Admin Sign Out</span>
              </button>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-5 sm:p-7 lg:p-10 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
