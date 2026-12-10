import { create } from "zustand";
import { Customer } from "../types";
import * as customerService from "../services/customerService";
import { CustomerInput } from "../services/customerService";

type CustomerState = {
  customers: Customer[];
  loading: boolean; 
  saving: boolean; 
  error: string | null;

  loadCustomers: () => Promise<void>;
  addCustomer: (data: CustomerInput) => Promise<boolean>;
  updateCustomer: (id: string, data: CustomerInput) => Promise<boolean>;
  deleteCustomer: (id: string) => Promise<boolean>;
  changeBalance: (id: string, change: number) => void;
  reset: () => void;
};

const sortByName = (list: Customer[]) =>
  [...list].sort((a, b) => a.name.localeCompare(b.name));

export const useCustomerStore = create<CustomerState>((set) => ({
  customers: [],
  loading: false,
  saving: false,
  error: null,

  loadCustomers: async () => {
    set({ loading: true, error: null });
    try {
      const customers = await customerService.getCustomers();
      set({ customers, loading: false });
    } catch {
      set({ loading: false, error: "Could not load customers. Check your internet." });
    }
  },

  addCustomer: async (data) => {
    set({ saving: true, error: null });
    try {
      const customer = await customerService.addCustomer(data);
      set((state) => ({ customers: sortByName([...state.customers, customer]), saving: false }));
      return true;
    } catch {
      set({ saving: false, error: "Could not add customer." });
      return false;
    }
  },

  updateCustomer: async (id, data) => {
    set({ saving: true, error: null });
    try {
      await customerService.updateCustomer(id, data);
      set((state) => ({
        customers: sortByName(state.customers.map((c) => (c.id === id ? { ...c, ...data } : c))),
        saving: false,
      }));
      return true;
    } catch {
      set({ saving: false, error: "Could not update customer." });
      return false;
    }
  },

  deleteCustomer: async (id) => {
    set({ saving: true, error: null });
    try {
      await customerService.deleteCustomer(id);
      set((state) => ({ customers: state.customers.filter((c) => c.id !== id), saving: false }));
      return true;
    } catch {
      set({ saving: false, error: "Could not delete customer." });
      return false;
    }
  },

  changeBalance: (id, change) =>
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id ? { ...c, balance: c.balance + change } : c
      ),
    })),

  reset: () => set({ customers: [], loading: false, saving: false, error: null }),
}));