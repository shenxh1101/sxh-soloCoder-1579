import { useState, useMemo, useEffect } from 'react';
import {
  CalendarClock,
  ShoppingCart,
  Calculator,
  ChevronDown,
  ChevronUp,
  Save,
  Check,
  Package,
} from 'lucide-react';
import { useProductStore } from '@/store/useProductStore';
import { useIngredientStore } from '@/store/useIngredientStore';
import { useProductionStore } from '@/store/useProductionStore';
import { useToast } from '@/components/Toast/Toast';
import {
  calculateIngredientRequirements,
  calculateProductionCost,
  calculateProductCost,
  formatCurrency,
} from '@/utils/calculator';
import { getTodayStr, formatDateChinese, getDayOfWeek } from '@/utils/date';
import type { ProductionItem } from '@/types';

export default function Production() {
  const { products } = useProductStore();
  const { ingredients, updateStock } = useIngredientStore();
  const { plans, addPlan, updatePlan, getPlanByDate } = useProductionStore();
  const { showToast } = useToast();

  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [productionItems, setProductionItems] = useState<ProductionItem[]>([]);
  const [showPurchaseList, setShowPurchaseList] = useState(true);
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    const existingPlan = getPlanByDate(selectedDate);
    if (existingPlan) {
      setProductionItems(existingPlan.items);
      setIsConfirmed(existingPlan.status === 'confirmed');
    } else {
      setProductionItems(
        products.map((p) => ({ productId: p.id, quantity: 0 }))
      );
      setIsConfirmed(false);
    }
  }, [selectedDate, products, getPlanByDate]);

  const requirements = useMemo(() => {
    const validItems = productionItems.filter((item) => item.quantity > 0);
    return calculateIngredientRequirements(validItems, products, ingredients);
  }, [productionItems, products, ingredients]);

  const totalCost = useMemo(() => {
    return calculateProductionCost(productionItems, products, ingredients);
  }, [productionItems, products, ingredients]);

  const totalQuantity = useMemo(() => {
    return productionItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [productionItems]);

  const handleQuantityChange = (productId: string, quantity: number) => {
    setProductionItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(0, quantity) }
          : item
      )
    );
  };

  const handleSave = () => {
    const existingPlan = getPlanByDate(selectedDate);
    const validItems = productionItems.filter((item) => item.quantity > 0);

    if (validItems.length === 0) {
      showToast('warning', '请至少输入一个产品的产量');
      return;
    }

    if (existingPlan && existingPlan.inventoryDeducted) {
      existingPlan.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          product.recipe.forEach(ri => {
            updateStock(ri.ingredientId, ri.quantity * item.quantity);
          });
        }
      });
    }

    validItems.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        product.recipe.forEach(ri => {
          updateStock(ri.ingredientId, -ri.quantity * item.quantity);
        });
      }
    });

    if (existingPlan) {
      updatePlan(existingPlan.id, {
        items: validItems,
        totalCost,
        status: 'draft',
        inventoryDeducted: true,
      });
    } else {
      addPlan({
        date: selectedDate,
        items: validItems,
        totalCost,
        status: 'draft',
        inventoryDeducted: true,
      });
    }

    setIsConfirmed(false);
    showToast('success', '生产计划已保存，原料库存已同步扣减');
  };

  const handleConfirm = () => {
    const existingPlan = getPlanByDate(selectedDate);
    if (existingPlan) {
      if (!existingPlan.inventoryDeducted) {
        existingPlan.items.forEach(item => {
          const product = products.find(p => p.id === item.productId);
          if (product) {
            product.recipe.forEach(ri => {
              updateStock(ri.ingredientId, -ri.quantity * item.quantity);
            });
          }
        });
        updatePlan(existingPlan.id, { 
          status: 'confirmed',
          inventoryDeducted: true,
        });
      } else {
        updatePlan(existingPlan.id, { status: 'confirmed' });
      }
      setIsConfirmed(true);
      showToast('success', '生产计划已确认，可以开始采购啦！');
    } else {
      handleSave();
      const plan = getPlanByDate(selectedDate);
      if (plan) {
        updatePlan(plan.id, { status: 'confirmed' });
        setIsConfirmed(true);
      }
    }
  };

  const recentDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      dates.push({
        date: d.toISOString().split('T')[0],
        label: i === 0 ? '今天' : getDayOfWeek(d),
      });
    }
    return dates;
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-crust">
            生产计划
          </h1>
          <p className="mt-1 text-bakery-600">
            输入今日产量，自动计算原料需求和采购清单
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleSave} className="btn-secondary flex items-center gap-2">
            <Save className="w-4 h-4" />
            保存计划
          </button>
          <button
            onClick={handleConfirm}
            disabled={isConfirmed}
            className={`btn-primary flex items-center gap-2 ${
              isConfirmed ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            <Check className="w-4 h-4" />
            {isConfirmed ? '已确认' : '确认计划'}
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex items-center gap-2 mb-3">
          <CalendarClock className="w-5 h-5 text-wheat" />
          <span className="font-medium text-bakery-800">选择生产日期</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {recentDates.map((d) => {
            const plan = plans.find((p) => p.date === d.date);
            const isSelected = selectedDate === d.date;
            const hasPlan = !!plan;
            return (
              <button
                key={d.date}
                onClick={() => setSelectedDate(d.date)}
                className={`flex-shrink-0 px-4 py-3 rounded-xl text-center transition-all
                  ${
                    isSelected
                      ? 'bg-wheat text-white shadow-soft'
                      : 'bg-bakery-50 text-bakery-700 hover:bg-bakery-100'
                  }`}
              >
                <p className="text-sm font-medium">{d.label}</p>
                <p className="text-lg font-bold font-display">
                  {new Date(d.date).getDate()}
                </p>
                {hasPlan && (
                  <p
                    className={`text-xs mt-1 ${
                      isSelected ? 'text-white/80' : 'text-wheat'
                    }`}
                  >
                    已有计划
                  </p>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-bakery-500">
          {formatDateChinese(selectedDate)} 的生产计划
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-semibold text-crust flex items-center gap-2">
                <Calculator className="w-5 h-5 text-wheat" />
                产量输入
              </h2>
              <div className="text-sm text-bakery-500">
                共 {totalQuantity} 个产品
              </div>
            </div>

            <div className="space-y-3">
              {products.map((product) => {
                const item = productionItems.find(
                  (i) => i.productId === product.id
                );
                const quantity = item?.quantity || 0;
                const unitCost = calculateProductCost(product, ingredients);
                const itemTotal = quantity * unitCost;

                return (
                  <div
                    key={product.id}
                    className={`flex items-center gap-4 p-4 rounded-xl transition-all
                      ${
                        quantity > 0
                          ? 'bg-bakery-100/60 border border-wheat/30'
                          : 'bg-bakery-50/50 border border-transparent'
                      }`}
                  >
                    <span className="text-3xl">{product.icon}</span>

                    <div className="flex-1">
                      <h3 className="font-medium text-bakery-800">
                        {product.name}
                      </h3>
                      <p className="text-sm text-bakery-500">
                        单位成本 {formatCurrency(unitCost)} / {product.unit}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          handleQuantityChange(product.id, quantity - 5)
                        }
                        className="w-8 h-8 rounded-lg bg-white border border-bakery-200
                          text-bakery-600 hover:bg-bakery-100 transition-colors
                          flex items-center justify-center font-bold"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) =>
                          handleQuantityChange(
                            product.id,
                            Number(e.target.value)
                          )
                        }
                        className="w-20 text-center input-field !py-1.5 text-lg font-bold"
                        min="0"
                      />
                      <button
                        onClick={() =>
                          handleQuantityChange(product.id, quantity + 5)
                        }
                        className="w-8 h-8 rounded-lg bg-white border border-bakery-200
                          text-bakery-600 hover:bg-bakery-100 transition-colors
                          flex items-center justify-center font-bold"
                      >
                        +
                      </button>
                    </div>

                    <div className="w-24 text-right">
                      <p className="text-sm text-bakery-500">小计成本</p>
                      <p className="font-bold text-wheat">
                        {formatCurrency(itemTotal)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6 bg-gradient-to-br from-wheat/10 to-caramel-100/30">
            <h2 className="font-display text-lg font-semibold text-crust mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-wheat" />
              采购汇总
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-bakery-600">产品种类</span>
                <span className="font-bold text-bakery-800">
                  {productionItems.filter((i) => i.quantity > 0).length} 种
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-bakery-600">总产量</span>
                <span className="font-bold text-bakery-800">
                  {totalQuantity} 个
                </span>
              </div>
              <div className="border-t border-bakery-200 pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-bakery-800">预计总成本</span>
                  <span className="text-2xl font-bold text-wheat font-display">
                    {formatCurrency(totalCost)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <button
              onClick={() => setShowPurchaseList(!showPurchaseList)}
              className="w-full flex items-center justify-between text-left"
            >
              <h2 className="font-display text-lg font-semibold text-crust flex items-center gap-2">
                <Package className="w-5 h-5 text-wheat" />
                原料采购清单
              </h2>
              {showPurchaseList ? (
                <ChevronUp className="w-5 h-5 text-bakery-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-bakery-500" />
              )}
            </button>

            {showPurchaseList && (
              <div className="mt-4 space-y-2">
                {requirements.length === 0 ? (
                  <p className="text-center py-6 text-bakery-400 text-sm">
                    输入产量后自动生成采购清单
                  </p>
                ) : (
                  <>
                    {requirements.map((req) => {
                      const ing = ingredients.find(
                        (i) => i.id === req.ingredientId
                      );
                      const stockDiff = ing ? req.totalQuantity - ing.stock : 0;
                      const needPurchase = stockDiff > 0;

                      return (
                        <div
                          key={req.ingredientId}
                          className={`p-3 rounded-lg transition-colors
                            ${
                              needPurchase
                                ? 'bg-amber-50 border border-amber-200/50'
                                : 'bg-bakery-50'
                            }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-medium text-bakery-800">
                              {req.name}
                            </span>
                            <span className="text-sm font-bold text-wheat">
                              {formatCurrency(req.totalCost)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-bakery-600">
                              需要 {req.totalQuantity.toFixed(0)} {req.unit}
                            </span>
                            {ing && (
                              <span
                                className={
                                  needPurchase ? 'text-amber-600' : 'text-green-600'
                                }
                              >
                                {needPurchase
                                  ? `需采购 ${stockDiff.toFixed(0)} ${req.unit}`
                                  : `库存充足 (${ing.stock})`}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-3 border-t border-bakery-200">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-bakery-800">
                          采购总计
                        </span>
                        <span className="text-xl font-bold text-wheat">
                          {formatCurrency(totalCost)}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
