import { create } from "zustand";
import { Entry } from "../types";
import * as entryService from "../services/entryService";
import { EntryInput } from "../services/entryService";
import { useCustomerStore } from "./customerStore";

type EntryState = {
  entries: Entry[];
  loading: boolean;
  saving: boolean;
  error: string | null;

  loadEntries: (customerId: string) => Promise<void>;
  addEntry: (customerId: string, data: EntryInput) => Promise<boolean>;
  updateEntry: (customerId: string, oldEntry: Entry, data: EntryInput) => Promise<boolean>;
  deleteEntry: (customerId: string, entry: Entry) => Promise<boolean>;
  reset: () => void;
};

export const useEntryStore = create<EntryState>((set) => ({
  entries: [],
  loading: false,
  saving: false,
  error: null,

  loadEntries: async (customerId) => {
    set({ entries: [], loading: true, error: null });
    try {
      const entries = await entryService.getEntries(customerId);
      set({ entries, loading: false });
    } catch {
      set({ loading: false, error: "Could not load history." });
    }
  },

  addEntry: async (customerId, data) => {
    set({ saving: true, error: null });
    try {
      const { entry, change } = await entryService.addEntry(customerId, data);
      set((state) => ({ entries: [entry, ...state.entries], saving: false }));
      useCustomerStore.getState().changeBalance(customerId, change);
      return true;
    } catch {
      set({ saving: false, error: "Could not save entry." });
      return false;
    }
  },

  updateEntry: async (customerId, oldEntry, data) => {
    set({ saving: true, error: null });
    try {
      const change = await entryService.updateEntry(customerId, oldEntry, data);
      set((state) => ({
        entries: state.entries.map((e) => (e.id === oldEntry.id ? { ...e, ...data } : e)),
        saving: false,
      }));
      useCustomerStore.getState().changeBalance(customerId, change);
      return true;
    } catch {
      set({ saving: false, error: "Could not update entry." });
      return false;
    }
  },

  deleteEntry: async (customerId, entry) => {
    set({ saving: true, error: null });
    try {
      const change = await entryService.deleteEntry(customerId, entry);
      set((state) => ({ entries: state.entries.filter((e) => e.id !== entry.id), saving: false }));
      useCustomerStore.getState().changeBalance(customerId, change);
      return true;
    } catch {
      set({ saving: false, error: "Could not delete entry." });
      return false;
    }
  },

  reset: () => set({ entries: [], loading: false, saving: false, error: null }),
}));