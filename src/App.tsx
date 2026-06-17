import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import { ToastProvider } from '@/components/Toast/Toast';
import Dashboard from '@/pages/Dashboard/Dashboard';
import Recipes from '@/pages/Recipes/Recipes';
import Production from '@/pages/Production/Production';
import Inventory from '@/pages/Inventory/Inventory';
import Costs from '@/pages/Costs/Costs';
import Reports from '@/pages/Reports/Reports';

export default function App() {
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
