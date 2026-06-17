import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, ChefHat } from 'lucide-react';
import { useProductStore } from '@/store/useProductStore';
import { useIngredientStore } from '@/store/useIngredientStore';
import Modal from '@/components/Modal/Modal';
import { useToast } from '@/components/Toast/Toast';
import {
  calculateProductCost,
  formatCurrency,
  calculateProfitMargin,
} from '@/utils/calculator';
import type { Product, RecipeItem } from '@/types';

const productIcons = ['🍞', '🥐', '🥖', '🥨', '🧁', '🎂', '🍰', '🍪', '🥧', '🍩', '🥯', '🫓'];

export default function Recipes() {
  const { products, addProduct, updateProduct, deleteProduct, updateRecipe } =
    useProductStore();
  const { ingredients } = useIngredientStore();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    icon: '🍞',
    price: 0,
    unit: '个',
  });
  const [recipeItems, setRecipeItems] = useState<RecipeItem[]>([]);

  const productsWithCost = useMemo(() => {
    return products.map((product) => ({
      ...product,
      cost: calculateProductCost(product, ingredients),
      profitMargin: calculateProfitMargin(
        product.price,
        calculateProductCost(product, ingredients)
      ),
    }));
  }, [products, ingredients]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', icon: '🍞', price: 0, unit: '个' });
    setRecipeItems([]);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      icon: product.icon,
      price: product.price,
      unit: product.unit,
    });
    setRecipeItems([...product.recipe]);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      showToast('error', '请输入产品名称');
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: formData.name,
        icon: formData.icon,
        price: Number(formData.price),
        unit: formData.unit,
      });
      updateRecipe(editingProduct.id, recipeItems);
      showToast('success', '产品更新成功');
    } else {
      addProduct({
        name: formData.name,
        icon: formData.icon,
        price: Number(formData.price),
        unit: formData.unit,
        recipe: recipeItems,
      });
      showToast('success', '产品添加成功');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`确定要删除「${name}」吗？`)) {
      deleteProduct(id);
      showToast('success', '产品删除成功');
    }
  };

  const addRecipeItem = () => {
    if (ingredients.length > 0) {
      setRecipeItems([
        ...recipeItems,
        { ingredientId: ingredients[0].id, quantity: 0 },
      ]);
    }
  };

  const updateRecipeItem = (index: number, field: string, value: string | number) => {
    const updated = [...recipeItems];
    updated[index] = { ...updated[index], [field]: value };
    setRecipeItems(updated);
  };

  const removeRecipeItem = (index: number) => {
    const updated = recipeItems.filter((_, i) => i !== index);
    setRecipeItems(updated);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-crust">
            配方管理
          </h1>
          <p className="mt-1 text-bakery-600">
            管理产品配方和成本，共 {products.length} 种产品
          </p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          添加产品
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {productsWithCost.map((product, index) => (
          <div
            key={product.id}
            className="card p-5 card-hover animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="text-4xl">{product.icon}</div>
              <div className="flex gap-1">
                <button
                  onClick={() => openEditModal(product)}
                  className="p-2 rounded-lg hover:bg-bakery-100 text-bakery-500 hover:text-wheat transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(product.id, product.name)}
                  className="p-2 rounded-lg hover:bg-red-50 text-bakery-500 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="font-display text-lg font-semibold text-crust">
              {product.name}
            </h3>

            <div className="mt-3 flex items-center gap-3">
              <div>
                <p className="text-xs text-bakery-500">售价</p>
                <p className="text-lg font-bold text-wheat">
                  {formatCurrency(product.price)}
                </p>
              </div>
              <div className="h-8 w-px bg-bakery-200" />
              <div>
                <p className="text-xs text-bakery-500">成本</p>
                <p className="text-lg font-bold text-bread">
                  {formatCurrency(product.cost)}
                </p>
              </div>
              <div className="h-8 w-px bg-bakery-200" />
              <div>
                <p className="text-xs text-bakery-500">毛利率</p>
                <p
                  className={`text-lg font-bold ${
                    product.profitMargin >= 50
                      ? 'text-green-600'
                      : product.profitMargin >= 30
                      ? 'text-amber-600'
                      : 'text-red-500'
                  }`}
                >
                  {product.profitMargin.toFixed(0)}%
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-bakery-200/50">
              <p className="text-xs text-bakery-500 mb-2 flex items-center gap-1">
                <ChefHat className="w-3.5 h-3.5" />
                配方原料
              </p>
              <div className="flex flex-wrap gap-1.5">
                {product.recipe.slice(0, 4).map((item) => {
                  const ing = ingredients.find((i) => i.id === item.ingredientId);
                  return (
                    <span
                      key={item.ingredientId}
                      className="px-2 py-0.5 text-xs bg-bakery-100 text-bakery-700 rounded-md"
                    >
                      {ing?.name || '未知'} {item.quantity}
                      {ing?.unit}
                    </span>
                  );
                })}
                {product.recipe.length > 4 && (
                  <span className="px-2 py-0.5 text-xs bg-bakery-100 text-bakery-500 rounded-md">
                    +{product.recipe.length - 4}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? '编辑产品' : '添加产品'}
        size="lg"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-bakery-800 mb-1.5">
                产品名称
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="input-field"
                placeholder="如：吐司面包"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-bakery-800 mb-1.5">
                图标
              </label>
              <div className="flex flex-wrap gap-2 p-2 bg-bakery-50 rounded-lg">
                {productIcons.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`w-9 h-9 text-xl rounded-lg transition-all ${
                      formData.icon === icon
                        ? 'bg-wheat text-white shadow-soft scale-110'
                        : 'hover:bg-bakery-200'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-bakery-800 mb-1.5">
                  售价 (元)
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: Number(e.target.value) })
                  }
                  className="input-field"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-bakery-800 mb-1.5">
                  单位
                </label>
                <select
                  value={formData.unit}
                  onChange={(e) =>
                    setFormData({ ...formData, unit: e.target.value })
                  }
                  className="input-field"
                >
                  <option value="个">个</option>
                  <option value="条">条</option>
                  <option value="盒">盒</option>
                  <option value="份">份</option>
                  <option value="斤">斤</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-bakery-800">
                配方原料
              </label>
              <button
                type="button"
                onClick={addRecipeItem}
                className="text-sm text-wheat hover:text-crust font-medium flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                添加原料
              </button>
            </div>

            <div className="space-y-2">
              {recipeItems.length === 0 ? (
                <div className="text-center py-8 text-bakery-400 bg-bakery-50 rounded-lg">
                  暂无配方原料，点击上方「添加原料」开始配置
                </div>
              ) : (
                recipeItems.map((item, index) => {
                  const ing = ingredients.find((i) => i.id === item.ingredientId);
                  return (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-bakery-50 rounded-lg"
                    >
                      <select
                        value={item.ingredientId}
                        onChange={(e) =>
                          updateRecipeItem(index, 'ingredientId', e.target.value)
                        }
                        className="input-field flex-1 !py-1.5"
                      >
                        {ingredients.map((ing) => (
                          <option key={ing.id} value={ing.id}>
                            {ing.name} ({ing.unit})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          updateRecipeItem(index, 'quantity', Number(e.target.value))
                        }
                        className="input-field w-24 !py-1.5 text-right"
                        placeholder="0"
                        step="0.1"
                        min="0"
                      />
                      <span className="text-sm text-bakery-500 w-10">
                        {ing?.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeRecipeItem(index)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-bakery-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn-secondary"
            >
              取消
            </button>
            <button type="button" onClick={handleSave} className="btn-primary">
              {editingProduct ? '保存修改' : '添加产品'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
