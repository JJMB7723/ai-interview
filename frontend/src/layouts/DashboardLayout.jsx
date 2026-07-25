import React, { useContext, useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { 
  LayoutDashboard, User, FileText, BrainCircuit, Code,
  Calendar, LogOut, Sun, Moon, Menu, X, Users
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const candidateLinks = [
    { name: 'Dashboard', path: '/candidate', icon: LayoutDashboard },
    { name: 'Profile & Resume', path: '/candidate/profile', icon: User },
    { name: 'Mock Interviews', path: '/candidate/interviews', icon: BrainCircuit },
    { name: 'Coding Tests', path: '/candidate/assessments', icon: Code },
  ];

  const hrLinks = [
    { name: 'Overview', path: '/hr', icon: LayoutDashboard },
    { name: 'Candidates Info', path: '/hr/candidates', icon: Users },
    { name: 'Live Scheduler', path: '/hr/interviews', icon: Calendar },
    { name: 'Manage Tests', path: '/hr/assessments', icon: Code },
  ];

  const menuLinks = user?.role === 'HR' ? hrLinks : candidateLinks;

  if (!user) return null;

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#090a0f] text-slate-800 dark:text-slate-200 transition-colors duration-300 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white dark:bg-[#11131e] border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-brand-primary flex items-center justify-center text-white font-bold">H</div>
            <span className="font-display font-bold text-xl tracking-tight text-slate-900 dark:text-white">HireSense AI</span>
          </div>
          <button className="lg:hidden p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>
        
        {/* Navigation Menu */}
        <nav className="mt-6 px-4 space-y-1">
          {menuLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link 
                key={link.name} 
                to={link.path} 
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${isActive ? 'bg-brand-primary/10 text-brand-primary dark:text-[#c084fc]' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-855 hover:text-slate-950 dark:hover:text-white'}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={20} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
        
        {/* User Footer Panel */}
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11131e]">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="h-10 w-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold">
              {user.first_name?.[0] || user.email[0].toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <h4 className="font-semibold text-sm truncate text-slate-950 dark:text-white">
                {user.first_name} {user.last_name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate capitalize">
                {user.role.toLowerCase()} User
              </p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-white dark:bg-[#11131e] border-b border-slate-200 dark:border-slate-800">
          <button className="lg:hidden p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-805 text-slate-600 dark:text-slate-300" onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          
          <div className="font-display font-medium text-slate-600 dark:text-slate-400 capitalize">
            {user.role.toLowerCase()} Workspace
          </div>

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-slate-105 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
