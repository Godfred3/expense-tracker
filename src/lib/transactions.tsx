import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSQLiteContext, type SQLiteDatabase } from "expo-sqlite";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";

export type TransactionType = "expense" | "income";
export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  merchant: string;
  category: string;
  paymentMethod?: string;
  date: string;
};

const LEGACY_TRANSACTIONS_KEY = "@trackes/transactions";
const LEGACY_SETTINGS_KEY = "@trackes/settings";

type TransactionRow = Omit<Transaction, "paymentMethod"> & { payment_method: string | null };

export async function initializeDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      merchant TEXT NOT NULL,
      category TEXT NOT NULL,
      payment_method TEXT,
      date TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  const count = await db.getFirstAsync<{ count: number }>("SELECT COUNT(*) AS count FROM transactions");
  if (count?.count === 0) {
    const legacy = await AsyncStorage.getItem(LEGACY_TRANSACTIONS_KEY);
    const transactions: Transaction[] = legacy ? JSON.parse(legacy) : [];
    for (const transaction of transactions) {
      await db.runAsync(
        "INSERT OR REPLACE INTO transactions (id, type, amount, merchant, category, payment_method, date) VALUES (?, ?, ?, ?, ?, ?, ?)",
        transaction.id,
        transaction.type,
        transaction.amount,
        transaction.merchant,
        transaction.category,
        transaction.paymentMethod ?? null,
        transaction.date,
      );
    }
  }

  const settingsCount = await db.getFirstAsync<{ count: number }>("SELECT COUNT(*) AS count FROM settings");
  if (settingsCount?.count === 0) {
    const legacy = await AsyncStorage.getItem(LEGACY_SETTINGS_KEY);
    const settings = legacy ? JSON.parse(legacy) : { budget: 0, categories: [] };
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", "budget", String(settings.budget ?? 0));
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", "categories", JSON.stringify(settings.categories ?? []));
  }
}

type TransactionsContextValue = {
  transactions: Transaction[];
  isLoaded: boolean;
  addTransaction: (transaction: Omit<Transaction, "id">) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  budget: number;
  updateBudget: (budget: number) => Promise<void>;
  categories: string[];
  addCategory: (category: string) => Promise<void>;
  removeCategory: (category: string) => Promise<void>;
};

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [budget, setBudget] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const rows = await db.getAllAsync<TransactionRow>("SELECT id, type, amount, merchant, category, payment_method, date FROM transactions ORDER BY date DESC");
      const budgetRow = await db.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = ?", "budget");
      const categoriesRow = await db.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = ?", "categories");
      if (cancelled) return;
      setTransactions(rows.map(({ payment_method, ...row }) => ({ ...row, paymentMethod: payment_method ?? undefined })));
      setBudget(Number(budgetRow?.value ?? 0));
      setCategories(categoriesRow ? JSON.parse(categoriesRow.value) : []);
      setIsLoaded(true);
    })().catch(() => setIsLoaded(true));
    return () => { cancelled = true; };
  }, [db]);

  const addTransaction = async (transaction: Omit<Transaction, "id">) => {
    const next = { ...transaction, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` };
    await db.runAsync("INSERT INTO transactions (id, type, amount, merchant, category, payment_method, date) VALUES (?, ?, ?, ?, ?, ?, ?)", next.id, next.type, next.amount, next.merchant, next.category, next.paymentMethod ?? null, next.date);
    setTransactions((current) => [next, ...current]);
  };

  const updateTransaction = async (transaction: Transaction) => {
    await db.runAsync("UPDATE transactions SET type = ?, amount = ?, merchant = ?, category = ?, payment_method = ?, date = ? WHERE id = ?", transaction.type, transaction.amount, transaction.merchant, transaction.category, transaction.paymentMethod ?? null, transaction.date, transaction.id);
    setTransactions((current) => current.map((item) => item.id === transaction.id ? transaction : item));
  };

  const deleteTransaction = async (id: string) => {
    await db.runAsync("DELETE FROM transactions WHERE id = ?", id);
    setTransactions((current) => current.filter((item) => item.id !== id));
  };

  const updateBudget = async (nextBudget: number) => {
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", "budget", String(nextBudget));
    setBudget(nextBudget);
  };

  const addCategory = async (category: string) => {
    const next = [...categories, category];
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", "categories", JSON.stringify(next));
    setCategories(next);
  };

  const removeCategory = async (category: string) => {
    const next = categories.filter((item) => item !== category);
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", "categories", JSON.stringify(next));
    setCategories(next);
  };

  return <TransactionsContext.Provider value={{ transactions, isLoaded, addTransaction, updateTransaction, deleteTransaction, budget, updateBudget, categories, addCategory, removeCategory }}>{children}</TransactionsContext.Provider>;
}

export function useTransactions() {
  const context = useContext(TransactionsContext);
  if (!context) throw new Error("useTransactions must be used inside TransactionsProvider");
  return context;
}

export function formatCurrency(amount: number) {
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
