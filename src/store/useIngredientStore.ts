import { create } from 'zustand';
import type { Ingredient } from '../types';
import { getFromStorage, setToStorage } from '../utils/storage';
import { defaultIngredients } from '../data/mockData';

interface IngredientState {
  ingredients: Ingredient[];
  addIngredient: (ingredient: Omit<Ingredient, 'id'>) => void;
  updateIngredient: (id: string, ingredient: Partial<Ingredient>) => void;
  deleteIngredient: (id: string) => void;
  updateStock: (id: string, delta: number) => void;
  getIngredientById: (id: string) => Ingredient | undefined;
}

const STORAGE_KEY = 'bakery_ingredients';

const initialIngredients = getFromStorage<Ingredient[]>(STORAGE_KEY, defaultIngredients);

export const useIngredientStore = create<IngredientState>((set, get) => ({
  ingredients: initialIngredients,

  addIngredient: (ingredient) => {
    const newIngredient: Ingredient = {
      ...ingredient,
      id: `ing_${Date.now()}`,
    };
    set((state) => {
      const updated = [...state.ingredients, newIngredient];
      setToStorage(STORAGE_KEY, updated);
      return { ingredients: updated };
    });
  },

  updateIngredient: (id, ingredient) => {
    set((state) => {
      const updated = state.ingredients.map((i) =>
        i.id === id ? { ...i, ...ingredient } : i
      );
      setToStorage(STORAGE_KEY, updated);
      return { ingredients: updated };
    });
  },

  deleteIngredient: (id) => {
    set((state) => {
      const updated = state.ingredients.filter((i) => i.id !== id);
      setToStorage(STORAGE_KEY, updated);
      return { ingredients: updated };
    });
  },

  updateStock: (id, delta) => {
    set((state) => {
      const updated = state.ingredients.map((i) =>
        i.id === id ? { ...i, stock: Math.max(0, i.stock + delta) } : i
      );
      setToStorage(STORAGE_KEY, updated);
      return { ingredients: updated };
    });
  },

  getIngredientById: (id) => {
    return get().ingredients.find((i) => i.id === id);
  },
}));
