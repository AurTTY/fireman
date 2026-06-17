'use client';

import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  ClipboardCheck, 
  Shield, 
  FileText, 
  BarChart3, 
  Users
} from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { href: '/alertas', label: 'Alertas', icon: <AlertTriangle className="w-5 h-5" /> },
  { href: '/checklists', label: 'Checklists', icon: <ClipboardCheck className="w-5 h-5" /> },
  { href: '/rondas', label: 'Rondas', icon: <Shield className="w-5 h-5" /> },
  { href: '/registros', label: 'Registros', icon: <FileText className="w-5 h-5" /> },
  { href: '/relatorios', label: 'Relatórios', icon: <BarChart3 className="w-5 h-5" /> },
  { href: '/usuarios', label: 'Usuários', icon: <Users className="w-5 h-5" /> },
];

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  // Hide on auth pages
  if (pathname?.startsWith('/login') || pathname?.startsWith('/register')) {
    return null;
  }

  const mainItems = navItems.slice(0, 5);

  return (
    <>
      {/* Bottom Navigation - Mobile Only */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden bg-white dark:bg-gray-900 border-t-2 border-red-600 shadow-2xl z-40">
        <div className="flex items-center justify-between px-1">
          {/* Main items */}
          {mainItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href);
            return (
              <button
                key={item.href}
                onClick={() => {
                  router.push(item.href);
                }}
                className={`flex-1 flex flex-col items-center justify-center py-3 px-2 transition-all duration-200 ${
                  isActive
                    ? 'text-red-600 dark:text-red-500'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
                title={item.label}
              >
                <div className={`${isActive ? 'scale-110' : 'scale-100'}`}>
                  {item.icon}
                </div>
                <span className="text-xs mt-1 font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add padding to body on mobile to prevent content overlap */}
      <style>{`
        @media (max-width: 768px) {
          body {
            padding-bottom: 64px;
          }
        }
      `}</style>
    </>
  );
}
