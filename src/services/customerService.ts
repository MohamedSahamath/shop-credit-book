import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { Customer } from "../types";

export type CustomerInput = {
  name: string;
  phone: string;
  note: string;
};

function customersRef() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Not logged in");
  return collection(db, "users", uid, "customers");
}

export async function getCustomers(): Promise<Customer[]> {
  const snapshot = await getDocs(query(customersRef(), orderBy("name")));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Customer);
}

export async function addCustomer(data: CustomerInput): Promise<Customer> {
  const newCustomer = { ...data, balance: 0, createdAt: Date.now() };
  const ref = await addDoc(customersRef(), newCustomer);
  return { id: ref.id, ...newCustomer };
}

export async function updateCustomer(id: string, data: CustomerInput) {
  await updateDoc(doc(customersRef(), id), data);
}

export async function deleteCustomer(id: string) {
  const entries = await getDocs(collection(customersRef(), id, "entries"));
  for (const entry of entries.docs) {
    await deleteDoc(entry.ref);
  }
  await deleteDoc(doc(customersRef(), id));
}