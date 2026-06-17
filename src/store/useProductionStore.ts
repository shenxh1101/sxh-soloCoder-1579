import { create } from 'zustand';
import type { ProductionPlan, ProductionItem } from '../types';
import { getFromStorage, setToStorage } from '../utils/storage';
import { defaultProductionPlans } from '../data/mockData';

interface ProductionState {
  plans: ProductionPlan[];
  addPlan: (plan: Omit<ProductionPlan, 'id'>) => void;
  updatePlan: (id: string, plan: Partial<ProductionPlan>) => void;
  deletePlan: (id: string) => void;
  getPlanByDate: (date: string) => ProductionPlan | undefined;
  getPlanById: (id: string) => ProductionPlan | undefined;
  updatePlanItems: (planId: string, items: ProductionItem[]) => void;
}

const STORAGE_KEY = 'bakery_production_plans';

const initialPlans = getFromStorage<ProductionPlan[]>(STORAGE_KEY, defaultProductionPlans);

export const useProductionStore = create<ProductionState>((set, get) => ({
  plans: initialPlans,

  addPlan: (plan) => {
    const newPlan: ProductionPlan = {
      ...plan,
      id: `plan_${Date.now()}`,
    };
    set((state) => {
      const updated = [...state.plans, newPlan];
      setToStorage(STORAGE_KEY, updated);
      return { plans: updated };
    });
  },

  updatePlan: (id, plan) => {
    set((state) => {
      const updated = state.plans.map((p) =>
        p.id === id ? { ...p, ...plan } : p
      );
      setToStorage(STORAGE_KEY, updated);
      return { plans: updated };
    });
  },

  deletePlan: (id) => {
    set((state) => {
      const updated = state.plans.filter((p) => p.id !== id);
      setToStorage(STORAGE_KEY, updated);
      return { plans: updated };
    });
  },

  getPlanByDate: (date) => {
    return get().plans.find((p) => p.date === date);
  },

  getPlanById: (id) => {
    return get().plans.find((p) => p.id === id);
  },

  updatePlanItems: (planId, items) => {
    set((state) => {
      const updated = state.plans.map((p) =>
        p.id === planId ? { ...p, items } : p
      );
      setToStorage(STORAGE_KEY, updated);
      return { plans: updated };
    });
  },
}));
