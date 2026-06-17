import { useMemo, useState } from 'react';
import {
  BarChart3,
  TrendingDown,
  TrendingUp,
  Calendar,
  Trophy,
  AlertTriangle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  Cell,
} from 'recharts';
import { useProductStore } from '@/store/useProductStore';
import { useProductionStore } from '@/store/useProductionStore';
import { useWasteStore } from '@/store/useWasteStore';
import { useIngredientStore } from '@/store/useIngredientStore';
import {
  calculateProductCost,
  formatCurrency,
} from '@/utils/calculator';
import {
  formatDateChinese,
  getWeekDates,
  getMonthDates,
  getDayOfWeek,
} from '@/utils/date';

export default function Reports() {
  const { products } = useProductStore();
  const { plans } = useProductionStore();
  const { records: wasteRecords } = useWasteStore();
  const { ingredients } = useIngredientStore();

  const [period, setPeriod] = useState<'week' | 'month'>('week');

  const dates = period === 'week' ? getWeekDates() : getMonthDates();

  const productionData = useMemo(() => {
    return dates.map((date) => {
      const plan = plans.find((p) => p.date === date);
      const produced = plan?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;

      const dayWaste = wasteRecords
        .filter((r) => r.date === date)
        .reduce((sum, r) => sum + r.quantity, 0);

      const dayWasteCost = wasteRecords
        .filter((r) => r.date === date)
        .reduce((sum, r) => sum + r.cost, 0);

      return {
        date: period === 'week' ? getDayOfWeek(date) : date.slice(5),
        fullDate: date,
        产量: produced,
        损耗: dayWaste,
        销售: Math.max(0, produced - dayWaste),
        损耗成本: parseFloat(dayWasteCost.toFixed(2)),
      };
    });
  }, [dates, plans, wasteRecords, period]);

  const productSalesData = useMemo(() => {
    const productStats = products.map((product) => {
      let totalProduced = 0;
      let totalWaste = 0;
      let totalWasteCost = 0;

      dates.forEach((date) => {
        const plan = plans.find((p) => p.date === date);
        if (plan) {
          const item = plan.items.find((i) => i.productId === product.id);
          if (item) {
            totalProduced += item.quantity;
          }
        }

        const dayWastes = wasteRecords.filter(
          (r) => r.date === date && r.productId === product.id
        );
        dayWastes.forEach((w) => {
          totalWaste += w.quantity;
          totalWasteCost += w.cost;
        });
      });

      const unitCost = calculateProductCost(product, ingredients);

      return {
        id: product.id,
        name: product.name,
        icon: product.icon,
        price: product.price,
        unitCost,
        produced: totalProduced,
        sold: Math.max(0, totalProduced - totalWaste),
        waste: totalWaste,
        wasteCost: totalWasteCost,
        revenue: Math.max(0, totalProduced - totalWaste) * product.price,
        wasteRate: totalProduced > 0 ? (totalWaste / totalProduced) * 100 : 0,
      };
    });

    return productStats;
  }, [products, dates, plans, wasteRecords, ingredients]);

  const topSelling = useMemo(() => {
    return [...productSalesData].sort((a, b) => b.sold - a.sold).slice(0, 5);
  }, [productSalesData]);

  const topWaste = useMemo(() => {
    return [...productSalesData]
      .filter((p) => p.waste > 0)
      .sort((a, b) => b.wasteCost - a.wasteCost)
      .slice(0, 5);
  }, [productSalesData]);

  const totalStats = useMemo(() => {
    const totalProduced = productSalesData.reduce((sum, p) => sum + p.produced, 0);
    const totalSold = productSalesData.reduce((sum, p) => sum + p.sold, 0);
    const totalRevenue = productSalesData.reduce((sum, p) => sum + p.revenue, 0);
    const totalWasteCost = productSalesData.reduce((sum, p) => sum + p.wasteCost, 0);
    const totalWaste = productSalesData.reduce((sum, p) => sum + p.waste, 0);
    const wasteRate = totalProduced > 0 ? (totalWaste / totalProduced) * 100 : 0;

    return {
      totalProduced,
      totalSold,
      totalRevenue,
      totalWasteCost,
      totalWaste,
      wasteRate,
    };
  }, [productSalesData]);

  const barColors = ['#D4A574', '#8B6914', '#5D4037', '#B08050', '#C4A87A'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-crust">
            经营报表
          </h1>
          <p className="mt-1 text-bakery-600">
            分析销售和损耗数据，优化生产计划
          </p>
        </div>
        <div className="flex gap-2 bg-bakery-100 p-1 rounded-lg">
          <button
            onClick={() => setPeriod('week')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors
              ${
                period === 'week'
                  ? 'bg-white text-wheat shadow-sm'
                  : 'text-bakery-600 hover:text-bakery-800'
              }`}
          >
            本周
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors
              ${
                period === 'month'
                  ? 'bg-white text-wheat shadow-sm'
                  : 'text-bakery-600 hover:text-bakery-800'
              }`}
          >
            本月
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <div className="stat-card bg-gradient-to-br from-cream to-green-50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">总销售额</p>
              <p className="text-2xl font-bold text-green-600 font-display">
                {formatCurrency(totalStats.totalRevenue)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-bakery-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-wheat/20 rounded-xl">
              <BarChart3 className="w-6 h-6 text-wheat" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">总销量</p>
              <p className="text-2xl font-bold text-crust font-display">
                {totalStats.totalSold}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-red-50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 rounded-xl">
              <TrendingDown className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">损耗金额</p>
              <p className="text-2xl font-bold text-red-500 font-display">
                {formatCurrency(totalStats.totalWasteCost)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-amber-50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-100 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">损耗率</p>
              <p className="text-2xl font-bold text-amber-600 font-display">
                {totalStats.wasteRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-crust mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-wheat" />
            {period === 'week' ? '本周' : '本月'}生产与销售趋势
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DCC0" />
                <XAxis dataKey="date" stroke="#C4A87A" fontSize={12} />
                <YAxis stroke="#C4A87A" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFAF0',
                    border: '1px solid #E8DCC0',
                    borderRadius: '8px',
                    color: '#5D4037',
                  }}
                />
                <Legend />
                <Bar dataKey="产量" fill="#D4A574" radius={[4, 4, 0, 0]} />
                <Bar dataKey="销售" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="损耗" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-crust mb-4 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-red-500" />
            损耗成本趋势
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={productionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DCC0" />
                <XAxis dataKey="date" stroke="#C4A87A" fontSize={12} />
                <YAxis stroke="#C4A87A" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFAF0',
                    border: '1px solid #E8DCC0',
                    borderRadius: '8px',
                    color: '#5D4037',
                  }}
                  formatter={(value: number) => [`¥${value.toFixed(2)}`, '损耗成本']}
                />
                <Line
                  type="monotone"
                  dataKey="损耗成本"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ fill: '#ef4444', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-crust mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            销量排行 Top 5
          </h2>
          <div className="space-y-3">
            {topSelling.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-3 rounded-xl bg-bakery-50/80"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                    ${
                      index === 0
                        ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white'
                        : index === 1
                        ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white'
                        : index === 2
                        ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white'
                        : 'bg-bakery-200 text-bakery-700'
                    }`}
                >
                  {index + 1}
                </div>
                <span className="text-2xl">{item.icon}</span>
                <div className="flex-1">
                  <p className="font-medium text-bakery-800">{item.name}</p>
                  <p className="text-xs text-bakery-500">
                    售出 {item.sold} / 生产 {item.produced}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-wheat">
                    {formatCurrency(item.revenue)}
                  </p>
                  <p className="text-xs text-bakery-500">销售额</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-crust mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            损耗排行 Top 5
          </h2>
          <div className="space-y-3">
            {topWaste.length === 0 ? (
              <div className="text-center py-8 text-bakery-400">
                暂无损耗数据
              </div>
            ) : (
              topWaste.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 rounded-xl bg-red-50/50"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                      ${
                        index === 0
                          ? 'bg-gradient-to-br from-red-400 to-red-600 text-white'
                          : index === 1
                          ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white'
                          : index === 2
                          ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white'
                          : 'bg-bakery-200 text-bakery-700'
                      }`}
                  >
                    {index + 1}
                  </div>
                  <span className="text-2xl">{item.icon}</span>
                  <div className="flex-1">
                    <p className="font-medium text-bakery-800">{item.name}</p>
                    <p className="text-xs text-bakery-500">
                      损耗 {item.waste} 个 · 损耗率 {item.wasteRate.toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-500">
                      -{formatCurrency(item.wasteCost)}
                    </p>
                    <p className="text-xs text-bakery-500">损耗金额</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-lg font-semibold text-crust mb-4">
          各产品销售详情
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productSalesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8DCC0" />
              <XAxis dataKey="name" stroke="#C4A87A" fontSize={12} />
              <YAxis stroke="#C4A87A" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFAF0',
                  border: '1px solid #E8DCC0',
                  borderRadius: '8px',
                  color: '#5D4037',
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'revenue') return [formatCurrency(value), '销售额'];
                  return [value, name === 'sold' ? '销量' : '损耗'];
                }}
              />
              <Legend />
              <Bar dataKey="sold" name="销量" fill="#22c55e" radius={[4, 4, 0, 0]}>
                {productSalesData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                ))}
              </Bar>
              <Bar dataKey="waste" name="损耗" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
