import { useMemo, useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  PieChart,
  BarChart3,
  Edit2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useProductStore } from '@/store/useProductStore';
import { useIngredientStore } from '@/store/useIngredientStore';
import Modal from '@/components/Modal/Modal';
import { useToast } from '@/components/Toast/Toast';
import {
  calculateProductCost,
  formatCurrency,
  calculateProfitMargin,
} from '@/utils/calculator';

export default function Costs() {
  const { products, updateProduct } = useProductStore();
  const { ingredients } = useIngredientStore();
  const { showToast } = useToast();

  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [priceValue, setPriceValue] = useState(0);

  const productsWithCost = useMemo(() => {
    return products
      .map((product) => {
        const cost = calculateProductCost(product, ingredients);
        const profitMargin = calculateProfitMargin(product.price, cost);
        return {
          ...product,
          cost,
          profitMargin,
          profit: product.price - cost,
        };
      })
      .sort((a, b) => b.profitMargin - a.profitMargin);
  }, [products, ingredients]);

  const chartData = useMemo(() => {
    return productsWithCost.map((p) => ({
      name: p.name,
      icon: p.icon,
      成本: parseFloat(p.cost.toFixed(2)),
      售价: parseFloat(p.price.toFixed(2)),
      利润: parseFloat(p.profit.toFixed(2)),
    }));
  }, [productsWithCost]);

  const avgProfitMargin = useMemo(() => {
    if (productsWithCost.length === 0) return 0;
    const total = productsWithCost.reduce((sum, p) => sum + p.profitMargin, 0);
    return total / productsWithCost.length;
  }, [productsWithCost]);

  const totalCostValue = useMemo(() => {
    return ingredients.reduce((sum, i) => sum + i.stock * i.price, 0);
  }, [ingredients]);

  const openPriceModal = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      setEditingProductId(productId);
      setPriceValue(product.price);
      setIsPriceModalOpen(true);
    }
  };

  const handleSavePrice = () => {
    if (editingProductId && priceValue >= 0) {
      updateProduct(editingProductId, { price: priceValue });
      showToast('success', '售价已更新');
      setIsPriceModalOpen(false);
    }
  };

  const getProfitColor = (margin: number) => {
    if (margin >= 60) return 'text-green-600 bg-green-100';
    if (margin >= 40) return 'text-emerald-600 bg-emerald-100';
    if (margin >= 30) return 'text-amber-600 bg-amber-100';
    if (margin >= 20) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const barColors = ['#D4A574', '#8B6914', '#5D4037', '#B08050'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-crust">
          成本分析
        </h1>
        <p className="mt-1 text-bakery-600">
          分析产品成本和利润，辅助定价决策
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="stat-card bg-gradient-to-br from-cream to-bakery-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-wheat/20 rounded-xl">
              <DollarSign className="w-6 h-6 text-wheat" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">产品种类</p>
              <p className="text-2xl font-bold text-crust font-display">
                {products.length}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-green-50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">平均毛利率</p>
              <p className="text-2xl font-bold text-green-600 font-display">
                {avgProfitMargin.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-amber-50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-100 rounded-xl">
              <PieChart className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">库存总价值</p>
              <p className="text-2xl font-bold text-amber-600 font-display">
                {formatCurrency(totalCostValue)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-blue-50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">原料种类</p>
              <p className="text-2xl font-bold text-blue-600 font-display">
                {ingredients.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-crust mb-4">
            成本与售价对比
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DCC0" />
                <XAxis type="number" stroke="#C4A87A" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#C4A87A"
                  fontSize={12}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFAF0',
                    border: '1px solid #E8DCC0',
                    borderRadius: '8px',
                    color: '#5D4037',
                  }}
                  formatter={(value: number) => [`¥${value.toFixed(2)}`, '']}
                />
                <Bar dataKey="成本" radius={[0, 4, 4, 0]}>
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                  ))}
                </Bar>
                <Bar dataKey="利润" radius={[0, 4, 4, 0]} fill="#D4A574" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-crust mb-4">
            毛利率排行
          </h2>
          <div className="space-y-4">
            {productsWithCost.map((product, index) => (
              <div key={product.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{product.icon}</span>
                    <span className="font-medium text-bakery-800">
                      {product.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${
                        getProfitColor(product.profitMargin).split(' ')[0]
                      } ${getProfitColor(product.profitMargin).split(' ')[1]}`}
                    >
                      {product.profitMargin.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="h-2 bg-bakery-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(product.profitMargin, 100)}%`,
                      background:
                        product.profitMargin >= 50
                          ? 'linear-gradient(90deg, #86efac, #22c55e)'
                          : product.profitMargin >= 30
                          ? 'linear-gradient(90deg, #fcd34d, #f59e0b)'
                          : 'linear-gradient(90deg, #fca5a5, #ef4444)',
                    }}
                  />
                </div>
                <div className="flex justify-between text-xs text-bakery-500">
                  <span>成本：{formatCurrency(product.cost)}</span>
                  <span>售价：{formatCurrency(product.price)}</span>
                  <span>利润：{formatCurrency(product.profit)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-lg font-semibold text-crust mb-4">
          产品成本详情
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-bakery-500 border-b border-bakery-200">
                <th className="pb-3 font-medium">产品</th>
                <th className="pb-3 font-medium">单位成本</th>
                <th className="pb-3 font-medium">售价</th>
                <th className="pb-3 font-medium">单位利润</th>
                <th className="pb-3 font-medium">毛利率</th>
                <th className="pb-3 font-medium">建议</th>
                <th className="pb-3 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {productsWithCost.map((product) => (
                <tr key={product.id} className="table-row">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{product.icon}</span>
                      <span className="font-medium text-bakery-800">
                        {product.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-bakery-600">
                    {formatCurrency(product.cost)}
                  </td>
                  <td className="py-4 font-bold text-wheat">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="py-4 text-green-600 font-medium">
                    {formatCurrency(product.profit)}
                  </td>
                  <td className="py-4">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-bold
                        ${getProfitColor(product.profitMargin)}`}
                    >
                      {product.profitMargin.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-4 text-sm text-bakery-500">
                    {product.profitMargin >= 60
                      ? '利润优秀'
                      : product.profitMargin >= 40
                      ? '利润良好'
                      : product.profitMargin >= 30
                      ? '利润一般'
                      : product.profitMargin >= 20
                      ? '建议提价'
                      : '利润过低'}
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => openPriceModal(product.id)}
                      className="p-2 hover:bg-bakery-100 rounded-lg text-bakery-500 hover:text-wheat transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isPriceModalOpen}
        onClose={() => setIsPriceModalOpen(false)}
        title="调整售价"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-bakery-800 mb-1.5">
              售价 (元)
            </label>
            <input
              type="number"
              value={priceValue}
              onChange={(e) => setPriceValue(Number(e.target.value))}
              className="input-field text-lg font-bold"
              min="0"
              step="0.01"
            />
          </div>

          <div className="bg-bakery-50 p-4 rounded-xl text-sm text-bakery-600">
            <p>调整售价会影响毛利率和利润计算</p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsPriceModalOpen(false)}
              className="btn-secondary"
            >
              取消
            </button>
            <button type="button" onClick={handleSavePrice} className="btn-primary">
              保存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
