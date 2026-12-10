import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  increment,
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { Entry } from "../types";

export type EntryType = "credit" | "payment";

export type EntryInput = {
  type: EntryType;
  amount: number;
  note: string;
};

function getUid() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Not logged in");
  return uid;
}

function entriesRef(customerId: string) {
  return collection(db, "users", getUid(), "customers", customerId, "entries");
}

function customerDoc(customerId: string) {
  return doc(db, "users", getUid(), "customers", customerId);
}

export function balanceEffect(type: EntryType, amount: number) {
  return type === "credit" ? amount : -amount;
}

export async function getEntries(customerId: string): Promise<Entry[]> {
  const snapshot = await getDocs(query(entriesRef(customerId), orderBy("createdAt", "desc")));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Entry);
}

export async function addEntry(customerId: string, data: EntryInput) {
  const newEntry = { ...data, createdAt: Date.now() };
  const ref = await addDoc(entriesRef(customerId), newEntry);

  const change = balanceEffect(data.type, data.amount);
  await updateDoc(customerDoc(customerId), { balance: increment(change) });

  return { entry: { id: ref.id, ...newEntry } as Entry, change };
}

export async function updateEntry(customerId: string, oldEntry: Entry, data: EntryInput) {
  await updateDoc(doc(entriesRef(customerId), oldEntry.id), data);

  const change =
    balanceEffect(data.type, data.amount) - balanceEffect(oldEntry.type, oldEntry.amount);
  if (change !== 0) {
    await updateDoc(customerDoc(customerId), { balance: increment(change) });
  }
  return change;
}

export async function deleteEntry(customerId: string, entry: Entry) {
  await deleteDoc(doc(entriesRef(customerId), entry.id));

  const change = -balanceEffect(entry.type, entry.amount);
  await updateDoc(customerDoc(customerId), { balance: increment(change) });
  return change;
}