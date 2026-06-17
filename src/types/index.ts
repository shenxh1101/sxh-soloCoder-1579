export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  price: number;
  stock: number;
}

export interface RecipeItem {
  ingredientId: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  icon: string;
  price: number;
  unit: string;
  recipe: RecipeItem[];
}

export interface ProductionItem {
  productId: string;
  quantity: number;
}

export interface ProductionPlan {
  id: string;
  date: string;
  items: ProductionItem[];
  totalCost: number;
  status: 'draft' | 'confirmed';
  inventoryDeducted: boolean;
}

export interface WasteIngredientSnapshot {
  ingredientId: string;
  quantity: number;
}

export interface WasteRecord {
  id: string;
  date: string;
  productId: string;
  quantity: number;
  cost: number;
  note: string;
  recipeSnapshot: WasteIngredientSnapshot[];
}

export interface IngredientRequirement {
  ingredientId: string;
  name: string;
  unit: string;
  totalQuantity: number;
  unitPrice: number;
  totalCost: number;
}
