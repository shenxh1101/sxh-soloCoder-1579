import type { Product, Ingredient, WasteRecord, ProductionPlan } from '../types';

export const defaultIngredients: Ingredient[] = [
  { id: 'flour', name: '面粉', unit: '克', price: 0.006, stock: 10000 },
  { id: 'sugar', name: '白糖', unit: '克', price: 0.008, stock: 5000 },
  { id: 'egg', name: '鸡蛋', unit: '个', price: 1.2, stock: 100 },
  { id: 'butter', name: '黄油', unit: '克', price: 0.06, stock: 3000 },
  { id: 'milk', name: '牛奶', unit: '毫升', price: 0.008, stock: 5000 },
  { id: 'yeast', name: '酵母', unit: '克', price: 0.05, stock: 500 },
  { id: 'salt', name: '盐', unit: '克', price: 0.003, stock: 1000 },
  { id: 'cream', name: '淡奶油', unit: '毫升', price: 0.025, stock: 2000 },
];

export const defaultProducts: Product[] = [
  {
    id: 'toast',
    name: '吐司面包',
    icon: '🍞',
    price: 12,
    unit: '条',
    recipe: [
      { ingredientId: 'flour', quantity: 250 },
      { ingredientId: 'sugar', quantity: 20 },
      { ingredientId: 'egg', quantity: 1 },
      { ingredientId: 'butter', quantity: 20 },
      { ingredientId: 'milk', quantity: 100 },
      { ingredientId: 'yeast', quantity: 3 },
      { ingredientId: 'salt', quantity: 3 },
    ],
  },
  {
    id: 'cake',
    name: '戚风蛋糕',
    icon: '🎂',
    price: 38,
    unit: '个',
    recipe: [
      { ingredientId: 'flour', quantity: 80 },
      { ingredientId: 'sugar', quantity: 60 },
      { ingredientId: 'egg', quantity: 3 },
      { ingredientId: 'milk', quantity: 50 },
      { ingredientId: 'butter', quantity: 30 },
    ],
  },
  {
    id: 'cookie',
    name: '曲奇饼干',
    icon: '🍪',
    price: 18,
    unit: '盒',
    recipe: [
      { ingredientId: 'flour', quantity: 100 },
      { ingredientId: 'sugar', quantity: 40 },
      { ingredientId: 'butter', quantity: 60 },
      { ingredientId: 'egg', quantity: 0.5 },
    ],
  },
  {
    id: 'tart',
    name: '葡式蛋挞',
    icon: '🥧',
    price: 6,
    unit: '个',
    recipe: [
      { ingredientId: 'flour', quantity: 15 },
      { ingredientId: 'butter', quantity: 10 },
      { ingredientId: 'egg', quantity: 0.5 },
      { ingredientId: 'milk', quantity: 20 },
      { ingredientId: 'sugar', quantity: 10 },
      { ingredientId: 'cream', quantity: 15 },
    ],
  },
];

const generateWasteRecords = (): WasteRecord[] => {
  const records: WasteRecord[] = [];
  const today = new Date();
  const products = defaultProducts;
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    products.forEach((product, idx) => {
      if (Math.random() > 0.3) {
        const quantity = Math.floor(Math.random() * 3) + (idx % 2);
        if (quantity > 0) {
          records.push({
            id: `waste-${dateStr}-${product.id}`,
            date: dateStr,
            productId: product.id,
            quantity,
            cost: 0,
            note: '',
          });
        }
      }
    });
  }
  
  return records;
};

const generateProductionPlans = (): ProductionPlan[] => {
  const plans: ProductionPlan[] = [];
  const today = new Date();
  const products = defaultProducts;
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const items = products.map(product => ({
      productId: product.id,
      quantity: Math.floor(Math.random() * 20) + 10,
    }));
    
    plans.push({
      id: `plan-${dateStr}`,
      date: dateStr,
      items,
      totalCost: 0,
      status: 'confirmed',
    });
  }
  
  return plans;
};

export const defaultWasteRecords: WasteRecord[] = generateWasteRecords();
export const defaultProductionPlans: ProductionPlan[] = generateProductionPlans();
