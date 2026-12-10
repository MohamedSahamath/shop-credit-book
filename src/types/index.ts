// A customer who buys on credit
export type Customer = {
  id: string;
  name: string;
  phone: string;
  note: string;
  balance: number; // how much they owe the shop
  createdAt: number;
};

// One credit or payment record for a customer
export type Entry = {
  id: string;
  type: "credit" | "payment"; // credit = took goods, payment = paid money
  amount: number;
  note: string;
  createdAt: number;
};