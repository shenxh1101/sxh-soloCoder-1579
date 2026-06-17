import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import { ToastProvider } from '@/components/Toast/Toast';
import Dashboard from '@/pages/Dashboard/Dashboard';
import Recipes from '@/pages/Recipes/Recipes';
import Production from '@/pages/Production/Production';
import Inventory from '@/pages/Inventory/Inventory';
import Costs from '@/pages/Costs/Costs';
import Reports from '@/pages/Reports/Reports';
import { useDataMigration } from '@/hooks/useDataMigration';
import { Loader2 } from 'lucide-react';

export default function App() {
  const isMigrationComplete = useDataMigration();

  if (!isMigrationComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bakery-200">
        <div className="flex items-center gap-3 text-bakery-800">
          <Loader2 className="w-6 h-6 animate-spin text-wheat" />
          <span className="font-medium">正在初始化数据...</span>
        </div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/recipes" element={<Recipes />} />
            <Route path="/production" element={<Production />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/costs" element={<Costs />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Layout>
      </Router>
    </ToastProvider>
  );
}
