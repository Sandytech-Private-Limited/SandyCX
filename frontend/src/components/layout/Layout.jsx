import { Outlet, NavLink } from 'react-router-dom';
import { Inbox, BarChart3, MessageCircle, Users, Settings, Zap } from 'lucide-react';
import { cn } from '../../utils/helpers';

const navItems = [
  { to: '/inbox', icon: Inbox, label: 'Inbox' },
  { to: '/dashboard', icon: BarChart3, label: 'Analytics' },
];

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <aside className="w-16 flex flex-col items-center py-4 gap-1 bg-brand-900 flex-shrink-0">
        {/* Logo */}
        <div className="w-10 h-10 rounded-xl bg-cyan-400/20 flex items-center justify-center mb-6">
          <Zap className="w-5 h-5 text-cyan-300" />
        </div>

        {/* Nav items */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-150 group relative',
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                )
              }
            >
              <Icon className="w-5 h-5" />
              <span className="absolute left-14 px-2 py-1 rounded-md bg-slate-900 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {label}
              </span>
            </NavLink>
          ))}
        </nav>

        {/* Widget link */}
        <a
          href="/widget"
          target="_blank"
          className="w-10 h-10 rounded-lg flex items-center justify-center text-white/50 hover:text-white/80 hover:bg-white/5 transition-all group relative"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="absolute left-14 px-2 py-1 rounded-md bg-slate-900 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
            Chat Widget
          </span>
        </a>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
