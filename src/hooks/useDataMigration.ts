import { useEffect, useState } from 'react';
import { useProductStore } from '@/store/useProductStore';
import { useIngredientStore } from '@/store/useIngredientStore';
import { useProductionStore } from '@/store/useProductionStore';
import { useWasteStore } from '@/store/useWasteStore';
import { getFromStorage, setToStorage } from '@/utils/storage';
import { calculateProductCost } from '@/utils/calculator';
import type { WasteRecord, ProductionPlan, WasteIngredientSnapshot } from '@/types';

const MIGRATION_VERSION_KEY = 'bakery_migration_version';
const CURRENT_VERSION = 2;

export function useDataMigration() {
  const [isMigrationComplete, setIsMigrationComplete] = useState(false);
  const { products } = useProductStore();
  const { ingredients, updateIngredient } = useIngredientStore();
  const { plans, updatePlan } = useProductionStore();
  const { records, updateRecord } = useWasteStore();

  useEffect(() => {
    if (products.length === 0 || ingredients.length === 0) return;

    const currentVersion = getFromStorage<number>(MIGRATION_VERSION_KEY, 0);
    if (currentVersion >= CURRENT_VERSION) {
      setIsMigrationComplete(true);
      return;
    }

    let needsUpdate = false;

    plans.forEach((plan) => {
      const p = plan as Partial<ProductionPlan>;
      if (p.inventoryDeducted === undefined) {
        updatePlan(plan.id, { inventoryDeducted: plan.status === 'confirmed' });
        needsUpdate = true;
      }
    });

    records.forEach((record) => {
      const r = record as Partial<WasteRecord>;
      let updatedFields: Partial<WasteRecord> = {};

      if (!r.recipeSnapshot || r.recipeSnapshot.length === 0) {
        const product = products.find((p) => p.id === record.productId);
        if (product) {
          const snapshot: WasteIngredientSnapshot[] = product.recipe.map((ri) => ({
            ingredientId: ri.ingredientId,
            quantity: ri.quantity,
          }));
          updatedFields.recipeSnapshot = snapshot;
        }
      }

      if (r.cost === undefined || r.cost === 0) {
        const product = products.find((p) => p.id === record.productId);
        if (product) {
          const unitCost = calculateProductCost(product, ingredients);
          updatedFields.cost = unitCost * record.quantity;
        }
      }

      if (Object.keys(updatedFields).length > 0) {
        updateRecord(record.id, updatedFields);
        needsUpdate = true;
      }
    });

    const rawPlans = getFromStorage<ProductionPlan[]>(
      'bakery_production_plans',
      []
    );
    rawPlans.forEach((plan) => {
      const p = plan as Partial<ProductionPlan>;
      if (p.inventoryDeducted === undefined) {
        p.inventoryDeducted = plan.status === 'confirmed';
        needsUpdate = true;
      }
    });
    if (needsUpdate && rawPlans.length > 0) {
      setToStorage('bakery_production_plans', rawPlans);
    }

    const rawRecords = getFromStorage<WasteRecord[]>('bakery_waste_records', []);
    rawRecords.forEach((record) => {
      const r = record as Partial<WasteRecord>;
      if (!r.recipeSnapshot || r.recipeSnapshot.length === 0) {
        const product = products.find((p) => p.id === record.productId);
        if (product) {
          r.recipeSnapshot = product.recipe.map((ri) => ({
            ingredientId: ri.ingredientId,
            quantity: ri.quantity,
          }));
        }
      }
      if (r.cost === undefined || r.cost === 0) {
        const product = products.find((p) => p.id === record.productId);
        if (product) {
          const unitCost = calculateProductCost(product, ingredients);
          r.cost = unitCost * record.quantity;
        }
      }
    });
    if (rawRecords.length > 0) {
      setToStorage('bakery_waste_records', rawRecords);
    }

    setToStorage(MIGRATION_VERSION_KEY, CURRENT_VERSION);
    setIsMigrationComplete(true);
  }, [products, ingredients, plans, records, updatePlan, updateRecord]);

  return isMigrationComplete;
}
