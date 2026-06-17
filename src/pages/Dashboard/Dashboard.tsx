import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  DollarSign,
  TrendingDown,
  TrendingUp,
  ChefHat,
  Package,
  BarChart3,
  Plus,
} from 'lucide-react';
import { useProductStore } from '@/store/useProductStore';
import { useIngredientStore } from '@/store/useIngredientStore';
import { useProductionStore } from '@/store/useProductionStore';
import { useWasteStore } from '@/store/useWasteStore';
import {
  calculateProductCost,
  calculateProductionCost,
  formatCurrency,
} from '@/utils/calculator';
import { getTodayStr, isThisMonth, formatDateChinese } from '@/utils/date';

export default function Dashboard() {
  const navigate = useNavigate();
  const { products } = useProductStore();
  const { ingredients } = useIngredientStore();
  const { plans } = useProductionStore();
  const { records: wasteRecords } = useWasteStore();

  const today = getTodayStr();
  const todayPlan = plans.find((p) => p.date === today);

  const stats = useMemo(() => {
    const todayProductionQuantity = todayPlan?.items.reduce(
      (sum, item) => sum + item.quantity,
      0
    ) || 0;

    const todayCost = todayPlan
      ? calculateProductionCost(todayPlan.items, products, ingredients)
      : 0;

    const monthWasteCost = wasteRecords
      .filter((r) => isThisMonth(r.date))
      .reduce((sum, r) => {
        const product = products.find((p) => p.id === r.productId);
        if (product) {
          const cost = calculateProductCost(product, ingredients);
          return sum + cost * r.quantity;
        }
        return sum;
      }, 0);

    const weekPlans = plans.filter((p) => {
      const planDate = new Date(p.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return planDate >= weekAgo && p.status === 'confirmed';
    });

    const productSales = products.map((product) => {
      let total = 0;
      weekPlans.forEach((plan) => {
        const item = plan.items.find((i) => i.productId === product.id);
        if (item) {
          total += item.quantity;
        }
      });

      const productWaste = wasteRecords
        .filter((r) => {
          const wasteDate = new Date(r.date);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return r.productId === product.id && wasteDate >= weekAgo;
        })
        .reduce((sum, r) => sum + r.quantity, 0);

      return {
        product,
        produced: total,
        sold: Math.max(0, total - productWaste),
        waste: productWaste,
      };
    });

    const topProducts = [...productSales]
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 3);

    const lowStockIngredients = ingredients.filter((i) => i.stock < 1000);

    return {
      todayProductionQuantity,
      todayCost,
      monthWasteCost,
      topProducts,
      lowStockIngredients,
    };
  }, [todayPlan, products, ingredients, plans, wasteRecords]);

  const quickActions = [
    {
      label: '创建生产计划',
      icon: CalendarClock,
      path: '/production',
      color: 'from-wheat to-caramel-500',
      bgColor: 'bg-bakery-100',
    },
    {
      label: '管理产品配方',
      icon: ChefHat,
      path: '/recipes',
      color: 'from-caramel-400 to-crust',
      bgColor: 'bg-caramel-100',
    },
    {
      label: '记录损耗',
      icon: Package,
      path: '/inventory',
      color: 'from-amber-500 to-orange-600',
      bgColor: 'bg-amber-100',
    },
    {
      label: '查看经营报表',
      icon: BarChart3,
      path: '/reports',
      color: 'from-emerald-500 to-teal-600',
      bgColor: 'bg-emerald-100',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-crust">
            早上好，烘焙师 ☀️
          </h1>
          <p className="mt-1 text-bakery-600">
            {formatDateChinese(new Date())}，今天也要加油哦～
          </p>
        </div>
        <button
          onClick={() => navigate('/production')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          新建计划
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="stat-card bg-gradient-to-br from-cream to-bakery-100">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-bakery-600">今日计划产量</p>
              <p className="mt-2 text-3xl font-bold text-crust font-display">
                {stats.todayProductionQuantity}
              </p>
              <p className="mt-1 text-xs text-bakery-500">个产品</p>
            </div>
            <div className="p-3 bg-wheat/20 rounded-xl">
              <CalendarClock className="w-6 h-6 text-wheat" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-bakery-500">
            <TrendingUp className="w-3 h-3 text-green-500" />
            <span>{todayPlan ? '计划已创建' : '还未创建计划'}</span>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-green-50">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-bakery-600">今日预计成本</p>
              <p className="mt-2 text-3xl font-bold text-green-700 font-display">
                {formatCurrency(stats.todayCost)}
              </p>
              <p className="mt-1 text-xs text-bakery-500">原料成本</p>
            </div>
            <div className="p-3 bg-green-100 rounded-xl">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-bakery-500">
            <TrendingUp className="w-3 h-3 text-green-500" />
            <span>基于配方自动计算</span>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-red-50">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-bakery-600">本月损耗金额</p>
              <p className="mt-2 text-3xl font-bold text-red-600 font-display">
                {formatCurrency(stats.monthWasteCost)}
              </p>
              <p className="mt-1 text-xs text-bakery-500">累计损耗</p>
            </div>
            <div className="p-3 bg-red-100 rounded-xl">
              <TrendingDown className="w-6 h-6 text-red-500" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-bakery-500">
            <TrendingDown className="w-3 h-3 text-red-500" />
            <span>需关注损耗控制</span>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-cream to-amber-50">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-bakery-600">产品种类</p>
              <p className="mt-2 text-3xl font-bold text-amber-700 font-display">
                {products.length}
              </p>
              <p className="mt-1 text-xs text-bakery-500">种在售产品</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-xl">
              <ChefHat className="w-6 h-6 text-amber-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-bakery-500">
            <Plus className="w-3 h-3 text-amber-500" />
            <span>可随时添加新品</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-crust mb-4">
            快捷操作
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.path}
                  onClick={() => navigate(action.path)}
                  className="flex flex-col items-center gap-3 p-5 rounded-xl
                    bg-bakery-50 hover:bg-bakery-100 border border-bakery-200/50
                    transition-all duration-200 hover:shadow-soft hover:-translate-y-1
                    group"
                >
                  <div
                    className={`p-3 rounded-xl bg-gradient-to-br ${action.color} shadow-soft
                      group-hover:scale-110 transition-transform duration-200`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-bakery-800">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-crust mb-4">
            本周畅销排行
          </h2>
          <div className="space-y-3">
            {stats.topProducts.map((item, index) => (
              <div
                key={item.product.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-bakery-50/80"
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
                <span className="text-2xl">{item.product.icon}</span>
                <div className="flex-1">
                  <p className="font-medium text-bakery-800">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-bakery-500">
                    售出 {item.sold} {item.product.unit}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-wheat">
                    {formatCurrency(item.sold * item.product.price)}
                  </p>
                  <p className="text-xs text-bakery-500">销售额</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {stats.lowStockIngredients.length > 0 && (
        <div className="card p-6 border-amber-200 bg-amber-50/30">
          <h2 className="font-display text-lg font-semibold text-crust mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-600" />
            库存预警
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.lowStockIngredients.map((ing) => (
              <div
                key={ing.id}
                className="p-3 rounded-lg bg-white/70 border border-amber-200/50"
              >
                <p className="text-sm font-medium text-bakery-800">{ing.name}</p>
                <p className="text-lg font-bold text-amber-600">
                  {ing.stock} {ing.unit}
                </p>
                <p className="text-xs text-bakery-500">库存不足</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
