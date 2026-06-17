import { useState, useMemo } from 'react';
import {
  Package,
  TrendingDown,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { useIngredientStore } from '@/store/useIngredientStore';
import { useProductStore } from '@/store/useProductStore';
import { useWasteStore } from '@/store/useWasteStore';
import { useToast } from '@/components/Toast/Toast';
import Modal from '@/components/Modal/Modal';
import {
  calculateProductCost,
  formatCurrency,
} from '@/utils/calculator';
import { getTodayStr, formatDateChinese, isThisMonth } from '@/utils/date';
import type { WasteRecord } from '@/types';

export default function Inventory() {
  const { ingredients, updateIngredient, updateStock } = useIngredientStore();
  const { products } = useProductStore();
  const { records, addRecord, deleteRecord, getRecordsByDate } = useWasteStore();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'stock' | 'waste'>('stock');
  const [isWasteModalOpen, setIsWasteModalOpen] = useState(false);
  const [isEditStockModalOpen, setIsEditStockModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<string | null>(null);
  const [stockValue, setStockValue] = useState(0);
  const [priceValue, setPriceValue] = useState(0);

  const [wasteForm, setWasteForm] = useState({
    productId: '',
    quantity: 0,
    date: getTodayStr(),
    note: '',
  });

  const todayRecords = useMemo(() => {
    return getRecordsByDate(getTodayStr());
  }, [getRecordsByDate]);

  const monthWasteCost = useMemo(() => {
    return records
      .filter((r) => isThisMonth(r.date))
      .reduce((sum, r) => sum + r.cost, 0);
  }, [records]);

  const todayWasteCost = useMemo(() => {
    return todayRecords.reduce((sum, r) => sum + r.cost, 0);
  }, [todayRecords]);

  const lowStockIngredients = useMemo(() => {
    return ingredients.filter((i) => i.stock < 1000);
  }, [ingredients]);

  const openWasteModal = () => {
    if (products.length > 0) {
      setWasteForm({
        productId: products[0].id,
        quantity: 0,
        date: getTodayStr(),
        note: '',
      });
    }
    setIsWasteModalOpen(true);
  };

  const openEditStockModal = (ingredientId: string) => {
    const ing = ingredients.find((i) => i.id === ingredientId);
    if (ing) {
      setEditingIngredient(ingredientId);
      setStockValue(ing.stock);
      setPriceValue(ing.price);
      setIsEditStockModalOpen(true);
    }
  };

  const handleSaveStock = () => {
    if (editingIngredient) {
      updateIngredient(editingIngredient, {
        stock: stockValue,
        price: priceValue,
      });
      showToast('success', '库存信息已更新');
      setIsEditStockModalOpen(false);
    }
  };

  const handleWasteSubmit = () => {
    if (!wasteForm.productId || wasteForm.quantity <= 0) {
      showToast('warning', '请选择产品并输入损耗数量');
      return;
    }

    const product = products.find((p) => p.id === wasteForm.productId);
    if (!product) return;

    const unitCost = calculateProductCost(product, ingredients);
    const totalCost = unitCost * wasteForm.quantity;

    const recipeSnapshot = product.recipe.map(r => ({
      ingredientId: r.ingredientId,
      quantity: r.quantity,
    }));

    recipeSnapshot.forEach((item) => {
      updateStock(item.ingredientId, -item.quantity * wasteForm.quantity);
    });

    addRecord({
      date: wasteForm.date,
      productId: wasteForm.productId,
      quantity: wasteForm.quantity,
      cost: totalCost,
      note: wasteForm.note,
      recipeSnapshot,
    });

    showToast('success', '损耗记录已保存，库存已自动扣减');
    setIsWasteModalOpen(false);
  };

  const handleDeleteWaste = (record: WasteRecord) => {
    const snapshot = record.recipeSnapshot;
    if (snapshot && snapshot.length > 0) {
      snapshot.forEach((item) => {
        updateStock(item.ingredientId, item.quantity * record.quantity);
      });
    } else {
      const product = products.find((p) => p.id === record.productId);
      if (product) {
        product.recipe.forEach((item) => {
          updateStock(item.ingredientId, item.quantity * record.quantity);
        });
      }
    }
    deleteRecord(record.id);
    showToast('success', '损耗记录已删除，库存已按登记时配方恢复');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-crust">
            库存与损耗
          </h1>
          <p className="mt-1 text-bakery-600">
            管理原料库存，记录产品损耗
          </p>
        </div>
        <button
          onClick={openWasteModal}
          className="btn-primary flex items-center gap-2"
        >
          <TrendingDown className="w-4 h-4" />
          记录损耗
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="stat-card bg-gradient-to-br from-cream to-bakery-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-wheat/20 rounded-xl">
              <Package className="w-6 h-6 text-wheat" />
            </div>
            <div>
              <p className="text-sm text-bakery-600">原料种类</p>
              <p className="text-2xl font-bold text-crust font-display">
                {ingredients.length} 种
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
              <p className="text-sm text-bakery-600">今日损耗</p>
              <p className="text-2xl font-bold text-red-600 font-display">
                {formatCurrency(todayWasteCost)}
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
              <p className="text-sm text-bakery-600">库存预警</p>
              <p className="text-2xl font-bold text-amber-600 font-display">
                {lowStockIngredients.length} 项
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex border-b border-bakery-200">
          <button
            onClick={() => setActiveTab('stock')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 -mb-px
              ${
                activeTab === 'stock'
                  ? 'text-wheat border-wheat'
                  : 'text-bakery-500 border-transparent hover:text-bakery-700'
              }`}
          >
            <Package className="w-4 h-4 inline-block mr-2" />
            原料库存
          </button>
          <button
            onClick={() => setActiveTab('waste')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 -mb-px
              ${
                activeTab === 'waste'
                  ? 'text-wheat border-wheat'
                  : 'text-bakery-500 border-transparent hover:text-bakery-700'
              }`}
          >
            <TrendingDown className="w-4 h-4 inline-block mr-2" />
            损耗记录
          </button>
        </div>

        {activeTab === 'stock' && (
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-bakery-500 border-b border-bakery-200">
                    <th className="pb-3 font-medium">原料名称</th>
                    <th className="pb-3 font-medium">单位</th>
                    <th className="pb-3 font-medium">当前库存</th>
                    <th className="pb-3 font-medium">单价</th>
                    <th className="pb-3 font-medium">库存价值</th>
                    <th className="pb-3 font-medium">状态</th>
                    <th className="pb-3 font-medium text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {ingredients.map((ing) => {
                    const isLow = ing.stock < 1000;
                    return (
                      <tr key={ing.id} className="table-row">
                        <td className="py-4">
                          <span className="font-medium text-bakery-800">
                            {ing.name}
                          </span>
                        </td>
                        <td className="py-4 text-bakery-600">{ing.unit}</td>
                        <td className="py-4">
                          <span
                            className={`font-bold ${
                              isLow ? 'text-amber-600' : 'text-bakery-800'
                            }`}
                          >
                            {ing.stock.toFixed(0)}
                          </span>
                        </td>
                        <td className="py-4 text-bakery-600">
                          ¥{ing.price}
                        </td>
                        <td className="py-4 font-medium text-wheat">
                          {formatCurrency(ing.stock * ing.price)}
                        </td>
                        <td className="py-4">
                          {isLow ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-amber-700 bg-amber-100 rounded-full">
                              <AlertTriangle className="w-3 h-3" />
                              库存不足
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">
                              <Check className="w-3 h-3" />
                              充足
                            </span>
                          )}
                        </td>
                        <td className="py-4 text-right">
                          <button
                            onClick={() => openEditStockModal(ing.id)}
                            className="p-2 hover:bg-bakery-100 rounded-lg text-bakery-500 hover:text-wheat transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'waste' && (
          <div className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-bakery-500">
                {formatDateChinese(getTodayStr())} 损耗记录
              </p>
              <p className="text-sm text-bakery-500">
                本月累计损耗：
                <span className="font-bold text-red-500">
                  {formatCurrency(monthWasteCost)}
                </span>
              </p>
            </div>

            {todayRecords.length === 0 ? (
              <div className="text-center py-12">
                <TrendingDown className="w-12 h-12 text-bakery-300 mx-auto mb-3" />
                <p className="text-bakery-400">今日暂无损耗记录</p>
                <p className="text-sm text-bakery-300 mt-1">
                  点击右上角「记录损耗」开始记录
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayRecords.map((record) => {
                  const product = products.find(
                    (p) => p.id === record.productId
                  );
                  return (
                    <div
                      key={record.id}
                      className="flex items-center gap-4 p-4 bg-bakery-50 rounded-xl"
                    >
                      <span className="text-3xl">{product?.icon || '🍞'}</span>
                      <div className="flex-1">
                        <p className="font-medium text-bakery-800">
                          {product?.name || '未知产品'}
                        </p>
                        <p className="text-sm text-bakery-500">
                          损耗 {record.quantity} {product?.unit || '个'}
                          {record.note && ` · ${record.note}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-red-500">
                          -{formatCurrency(record.cost)}
                        </p>
                        <p className="text-xs text-bakery-400">损耗成本</p>
                      </div>
                      <button
                        onClick={() => handleDeleteWaste(record)}
                        className="p-2 hover:bg-red-100 rounded-lg text-bakery-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <Modal
        isOpen={isWasteModalOpen}
        onClose={() => setIsWasteModalOpen(false)}
        title="记录损耗"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-bakery-800 mb-1.5">
              日期
            </label>
            <input
              type="date"
              value={wasteForm.date}
              onChange={(e) =>
                setWasteForm({ ...wasteForm, date: e.target.value })
              }
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-bakery-800 mb-1.5">
              产品
            </label>
            <select
              value={wasteForm.productId}
              onChange={(e) =>
                setWasteForm({ ...wasteForm, productId: e.target.value })
              }
              className="input-field"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.icon} {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-bakery-800 mb-1.5">
              损耗数量
            </label>
            <input
              type="number"
              value={wasteForm.quantity}
              onChange={(e) =>
                setWasteForm({
                  ...wasteForm,
                  quantity: Number(e.target.value),
                })
              }
              className="input-field"
              min="0"
              placeholder="输入损耗数量"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-bakery-800 mb-1.5">
              备注 (可选)
            </label>
            <input
              type="text"
              value={wasteForm.note}
              onChange={(e) =>
                setWasteForm({ ...wasteForm, note: e.target.value })
              }
              className="input-field"
              placeholder="如：变质、过期、退货等"
            />
          </div>

          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200/50">
            <p className="text-sm text-amber-700">
              <AlertTriangle className="w-4 h-4 inline-block mr-1 -mt-0.5" />
              记录损耗后将自动扣减对应原料库存
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsWasteModalOpen(false)}
              className="btn-secondary"
            >
              取消
            </button>
            <button type="button" onClick={handleWasteSubmit} className="btn-primary">
              确认记录
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isEditStockModalOpen}
        onClose={() => setIsEditStockModalOpen(false)}
        title="编辑库存"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-bakery-800 mb-1.5">
              当前库存
            </label>
            <input
              type="number"
              value={stockValue}
              onChange={(e) => setStockValue(Number(e.target.value))}
              className="input-field"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-bakery-800 mb-1.5">
              单价 (元)
            </label>
            <input
              type="number"
              value={priceValue}
              onChange={(e) => setPriceValue(Number(e.target.value))}
              className="input-field"
              min="0"
              step="0.001"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsEditStockModalOpen(false)}
              className="btn-secondary"
            >
              取消
            </button>
            <button type="button" onClick={handleSaveStock} className="btn-primary">
              保存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
