import { create } from 'zustand';
import type { Product, RecipeItem } from '../types';
import { getFromStorage, setToStorage } from '../utils/storage';
import { defaultProducts } from '../data/mockData';

interface ProductState {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProductById: (id: string) => Product | undefined;
  updateRecipe: (productId: string, recipe: RecipeItem[]) => void;
}

const STORAGE_KEY = 'bakery_products';

const initialProducts = getFromStorage<Product[]>(STORAGE_KEY, defaultProducts);

export const useProductStore = create<ProductState>((set, get) => ({
  products: initialProducts,

  addProduct: (product) => {
    const newProduct: Product = {
      ...product,
      id: `prod_${Date.now()}`,
    };
    set((state) => {
      const updated = [...state.products, newProduct];
      setToStorage(STORAGE_KEY, updated);
      return { products: updated };
    });
  },

  updateProduct: (id, product) => {
    set((state) => {
      const updated = state.products.map((p) =>
        p.id === id ? { ...p, ...product } : p
      );
      setToStorage(STORAGE_KEY, updated);
      return { products: updated };
    });
  },

  deleteProduct: (id) => {
    set((state) => {
      const updated = state.products.filter((p) => p.id !== id);
      setToStorage(STORAGE_KEY, updated);
      return { products: updated };
    });
  },

  getProductById: (id) => {
    return get().products.find((p) => p.id === id);
  },

  updateRecipe: (productId, recipe) => {
    set((state) => {
      const updated = state.products.map((p) =>
        p.id === productId ? { ...p, recipe } : p
      );
      setToStorage(STORAGE_KEY, updated);
      return { products: updated };
    });
  },
}));
