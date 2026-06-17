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

const calculateProductCost = (recipe: { ingredientId: string; quantity: number }[], ingredients: Ingredient[]): number => {
  return recipe.reduce((total, item) => {
    const ingredient = ingredients.find((i) => i.id === item.ingredientId);
    if (ingredient) {
      return total + item.quantity * ingredient.price;
    }
    return total;
  }, 0);
};

const generateProductionPlans = (): ProductionPlan[] => {
  const plans: ProductionPlan[] = [];
  const today = new Date();
  const products = defaultProducts;
  const ingredients = defaultIngredients;
  
  const ingredientUsage: Record<string, number> = {};
  ingredients.forEach(i => { ingredientUsage[i.id] = 0; });

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const items = products.map(product => {
      const quantity = Math.floor(Math.random() * 15) + 10;
      product.recipe.forEach(ri => {
        ingredientUsage[ri.ingredientId] += ri.quantity * quantity;
      });
      return { productId: product.id, quantity };
    });

    const totalCost = items.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        return sum + calculateProductCost(product.recipe, ingredients) * item.quantity;
      }
      return sum;
    }, 0);
    
    plans.push({
      id: `plan-${dateStr}`,
      date: dateStr,
      items,
      totalCost,
      status: 'confirmed',
      inventoryDeducted: true,
    });
  }

  ingredients.forEach(i => {
    i.stock = Math.max(0, i.stock - ingredientUsage[i.id]);
  });
  
  return plans;
};

const generateWasteRecords = (ingredients: Ingredient[], products: Product[]): WasteRecord[] => {
  const records: WasteRecord[] = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    products.forEach((product, idx) => {
      if (Math.random() > 0.3) {
        const quantity = Math.floor(Math.random() * 3) + (idx % 2);
        if (quantity > 0) {
          const unitCost = calculateProductCost(product.recipe, ingredients);
          records.push({
            id: `waste-${dateStr}-${product.id}`,
            date: dateStr,
            productId: product.id,
            quantity,
            cost: unitCost * quantity,
            note: '',
            recipeSnapshot: product.recipe.map(r => ({
              ingredientId: r.ingredientId,
              quantity: r.quantity,
            })),
          });

          product.recipe.forEach(ri => {
            const ing = ingredients.find(i => i.id === ri.ingredientId);
            if (ing) {
              ing.stock = Math.max(0, ing.stock - ri.quantity * quantity);
            }
          });
        }
      }
    });
  }
  
  return records;
};

export const defaultProductionPlans = generateProductionPlans();
export const defaultWasteRecords = generateWasteRecords(defaultIngredients, defaultProducts);
