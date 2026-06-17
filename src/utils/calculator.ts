import type { Product, Ingredient, ProductionItem, IngredientRequirement } from '../types';

export const calculateProductCost = (
  product: Product,
  ingredients: Ingredient[]
): number => {
  return product.recipe.reduce((total, item) => {
    const ingredient = ingredients.find((i) => i.id === item.ingredientId);
    if (ingredient) {
      return total + item.quantity * ingredient.price;
    }
    return total;
  }, 0);
};

export const calculateProductionCost = (
  items: ProductionItem[],
  products: Product[],
  ingredients: Ingredient[]
): number => {
  return items.reduce((total, item) => {
    const product = products.find((p) => p.id === item.productId);
    if (product) {
      const unitCost = calculateProductCost(product, ingredients);
      return total + unitCost * item.quantity;
    }
    return total;
  }, 0);
};

export const calculateIngredientRequirements = (
  items: ProductionItem[],
  products: Product[],
  ingredients: Ingredient[]
): IngredientRequirement[] => {
  const ingredientMap = new Map<string, number>();

  items.forEach((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (product) {
      product.recipe.forEach((recipeItem) => {
        const current = ingredientMap.get(recipeItem.ingredientId) || 0;
        ingredientMap.set(
          recipeItem.ingredientId,
          current + recipeItem.quantity * item.quantity
        );
      });
    }
  });

  const requirements: IngredientRequirement[] = [];
  ingredientMap.forEach((totalQuantity, ingredientId) => {
    const ingredient = ingredients.find((i) => i.id === ingredientId);
    if (ingredient) {
      requirements.push({
        ingredientId,
        name: ingredient.name,
        unit: ingredient.unit,
        totalQuantity,
        unitPrice: ingredient.price,
        totalCost: totalQuantity * ingredient.price,
      });
    }
  });

  return requirements.sort((a, b) => b.totalCost - a.totalCost);
};

export const calculateProfitMargin = (price: number, cost: number): number => {
  if (price === 0) return 0;
  return ((price - cost) / price) * 100;
};

export const formatCurrency = (value: number): string => {
  return `¥${value.toFixed(2)}`;
};

export const formatNumber = (value: number, decimals = 0): string => {
  return value.toFixed(decimals);
};
