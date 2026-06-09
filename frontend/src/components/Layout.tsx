import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import {
  Home, Calendar, BookOpen, Music2, MapPin, User,
  Users, Search, Bell, LogOut, Menu, ClipboardList
} from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Avatar } from './ui/Avatar';

const teacherNav = [
  { to: '/teacher', label: 'Inicio', icon: Home, end: true },
  { to: '/teacher/requests', label: 'Solicitudes', icon: ClipboardList },
  { to: '/teacher/auditions', label: 'Audiciones', icon: Music2 },
  { to: '/teacher/schedule', label: 'Horario', icon: Calendar },
  { to: '/teacher/reserve', label: 'Reservar', icon: BookOpen },
  { to: '/teacher/rooms', label: 'Aulas Berlín', icon: MapPin },
  { to: '/teacher/profile', label: 'Perfil', icon: User },
];

const familyNav = [
  { to: '/family', label: 'Inicio', icon: Home, end: true },
  { to: '/family/registration', label: 'Alta alumno', icon: Users },
  { to: '/family/find-teacher', label: 'Buscar profe', icon: Search },
  { to: '/family/my-request', label: 'Mi solicitud', icon: Bell },
  { to: '/family/agenda', label: 'Agenda', icon: Calendar },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';
  const navItems = isTeacher ? teacherNav : familyNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-stone-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-60 bg-white border-r border-stone-200 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:flex',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-stone-100">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <Music2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-semibold text-stone-900 text-sm">Aula Viva</div>
            <div className="text-xs text-stone-400">Berlín</div>
          </div>
        </div>

        {/* Role badge */}
        <div className="px-5 py-3">
          <span className={cn(
            'inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full',
            isTeacher ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'
          )}>
            {isTeacher ? '🎻 Profesor' : '👪 Familia'}
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto scrollbar-thin">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-amber-50 text-amber-700'
                    : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'
                )
              }
            >
              <Icon className="w-4 h-4 flex-none" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="border-t border-stone-100 p-3">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar name={user?.username || '?'} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-stone-700 truncate">{user?.username}</div>
              <div className="text-xs text-stone-400 truncate">{user?.email}</div>
            </div>
            <button onClick={handleLogout} className="text-stone-400 hover:text-stone-600 transition-colors" title="Cerrar sesión">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/20 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-stone-200">
          <button onClick={() => setMobileOpen(true)} className="text-stone-500">
            <Menu className="w-5 h-5" />
          </button>
          <div className="font-semibold text-stone-900">Aula Viva</div>
          <Avatar name={user?.username || '?'} size="sm" />
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
