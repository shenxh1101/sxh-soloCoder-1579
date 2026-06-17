import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ChefHat,
  CalendarClock,
  Package,
  DollarSign,
  BarChart3,
  Croissant,
} from 'lucide-react';
import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/', label: '首页概览', icon: LayoutDashboard },
  { path: '/recipes', label: '配方管理', icon: ChefHat },
  { path: '/production', label: '生产计划', icon: CalendarClock },
  { path: '/inventory', label: '库存损耗', icon: Package },
  { path: '/costs', label: '成本分析', icon: DollarSign },
  { path: '/reports', label: '经营报表', icon: BarChart3 },
];

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentPath, setCurrentPath] = useState(location.pathname);

  useEffect(() => {
    setCurrentPath(location.pathname);
  }, [location.pathname]);

  const handleNavClick = (path: string) => {
    navigate(path);
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-cream/80 backdrop-blur-sm border-r border-bakery-200/60 flex flex-col">
        <div className="p-6 border-b border-bakery-200/60">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-wheat to-crust rounded-xl flex items-center justify-center shadow-soft">
              <Croissant className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-crust">
                烘焙管家
              </h1>
              <p className="text-xs text-bakery-500">面包房好帮手</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path ||
              (item.path !== '/' && currentPath.startsWith(item.path));
            return (
              <button
                key={item.path}
                onClick={() => handleNavClick(item.path)}
                className={`nav-item w-full text-left ${isActive ? 'active' : ''}`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-bakery-200/60">
          <div className="text-xs text-bakery-400 text-center">
            让烘焙更轻松
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="p-8 min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}
