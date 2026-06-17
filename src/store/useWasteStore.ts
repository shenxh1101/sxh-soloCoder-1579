import { create } from 'zustand';
import type { WasteRecord } from '../types';
import { getFromStorage, setToStorage } from '../utils/storage';
import { defaultWasteRecords } from '../data/mockData';

interface WasteState {
  records: WasteRecord[];
  addRecord: (record: Omit<WasteRecord, 'id'>) => void;
  updateRecord: (id: string, record: Partial<WasteRecord>) => void;
  deleteRecord: (id: string) => void;
  getRecordsByDate: (date: string) => WasteRecord[];
  getRecordsByDateRange: (startDate: string, endDate: string) => WasteRecord[];
  getRecordsByProduct: (productId: string) => WasteRecord[];
}

const STORAGE_KEY = 'bakery_waste_records';

const initialRecords = getFromStorage<WasteRecord[]>(STORAGE_KEY, defaultWasteRecords);

export const useWasteStore = create<WasteState>((set, get) => ({
  records: initialRecords,

  addRecord: (record) => {
    const newRecord: WasteRecord = {
      ...record,
      id: `waste_${Date.now()}`,
    };
    set((state) => {
      const updated = [...state.records, newRecord];
      setToStorage(STORAGE_KEY, updated);
      return { records: updated };
    });
  },

  updateRecord: (id, record) => {
    set((state) => {
      const updated = state.records.map((r) =>
        r.id === id ? { ...r, ...record } : r
      );
      setToStorage(STORAGE_KEY, updated);
      return { records: updated };
    });
  },

  deleteRecord: (id) => {
    set((state) => {
      const updated = state.records.filter((r) => r.id !== id);
      setToStorage(STORAGE_KEY, updated);
      return { records: updated };
    });
  },

  getRecordsByDate: (date) => {
    return get().records.filter((r) => r.date === date);
  },

  getRecordsByDateRange: (startDate, endDate) => {
    return get().records.filter((r) => r.date >= startDate && r.date <= endDate);
  },

  getRecordsByProduct: (productId) => {
    return get().records.filter((r) => r.productId === productId);
  },
}));
