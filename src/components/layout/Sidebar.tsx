'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Shield,
  ClipboardCheck,
  Box,
  FileText,
  BarChart3,
  Users,
  AlertTriangle,
  Layers,
  LogOut,
  Moon,
  Sun,
  Flame,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useTheme } from '@/components/ThemeProvider';
import { logoutAction } from '@/actions/auth';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { SessionUser } from '@/types';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/rondas', label: 'Rondas', icon: Shield },
  { href: '/checklists', label: 'Checklists', icon: ClipboardCheck },
  { href: '/materiais', label: 'Materiais', icon: Box, roles: ['ADMIN', 'SUPERVISOR'] },
  { href: '/registros', label: 'Registros', icon: FileText },
  { href: '/relatorios', label: 'Relatórios', icon: BarChart3 },
  { href: '/alertas', label: 'Alertas', icon: AlertTriangle },
  { href: '/alertas/gerenciar', label: 'Gerenciar Alertas', icon: AlertTriangle, roles: ['ADMIN'] },
  { href: '/usuarios', label: 'Usuários', icon: Users, roles: ['ADMIN'] },
  { href: '/setores', label: 'Setores', icon: Layers, roles: ['ADMIN'] },
];

export function Sidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredNav = navItems.filter(
    (item) => !item.roles || item.roles.includes(user.role)
  );

  const handleLogout = async () => {
    await logoutAction();
    router.push('/login');
  };

  const NavContent = () => (
    <>
      <div className="flex items-center gap-3 px-4 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600">
          <Flame className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-gray-900 dark:text-white">Bombeiros</h1>
          <p className="text-xs text-gray-500">Gestão Civil</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {filteredNav.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 p-4 dark:border-gray-700">
        <div className="mb-3 px-2">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {user.nome}
          </p>
          <p className="text-xs text-gray-500">{user.role}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={toggleTheme}
            title="Alternar tema"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            onClick={handleLogout}
            title="Sair"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-red-600 dark:border-gray-700"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <button
        className="fixed left-4 top-4 z-50 rounded-lg bg-white p-2 shadow-md lg:hidden dark:bg-gray-900"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform dark:border-gray-700 dark:bg-gray-900 lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <NavContent />
      </aside>
    </>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-2">
          {i > 0 && <span>/</span>}
          {item.href ? (
            <Link href={item.href} className="hover:text-red-600">
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-900 dark:text-gray-100">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
