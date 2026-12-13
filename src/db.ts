import {
  AppBackupPayload,
  CurrencyRate,
  FamilyEvent,
  FamilyMember,
  FamilyMemory,
  FinanceCategory,
  FinanceTransaction,
  FoodEntry,
  FoodProduct,
  NoteItem,
  SavingsGoal,
  ShoppingItem,
  TaskItem,
  UserProfile,
} from './types';

const DB_NAME = 'my_life_db';
const DB_VERSION = 2;

export type StoreName =
  | 'meta'
  | 'products'
  | 'foodEntries'
  | 'categories'
  | 'rates'
  | 'transactions'
  | 'savingsGoals'
  | 'tasks'
  | 'notes'
  | 'familyMembers'
  | 'familyEvents'
  | 'familyMemories'
  | 'shoppingList';

const ALL_STORES: StoreName[] = [
  'meta',
  'products',
  'foodEntries',
  'categories',
  'rates',
  'transactions',
  'savingsGoals',
  'tasks',
  'notes',
  'familyMembers',
  'familyEvents',
  'familyMemories',
  'shoppingList',
];

export const DEFAULT_PROFILE: UserProfile = {
  id: 'default_user',
  name: 'Мой профиль',
  calorieGoal: 2200,
  proteinGoal: 150,
  fatGoal: 70,
  carbsGoal: 240,
  primaryCurrency: 'RUB',
};

export const DEFAULT_CATEGORIES: FinanceCategory[] = [
  { id: 'cat_food', name: 'Продукты', type: 'expense', icon: 'ShoppingBag', color: '#10b981' },
  { id: 'cat_home', name: 'Квартира', type: 'expense', icon: 'Home', color: '#3b82f6' },
  { id: 'cat_transport', name: 'Транспорт', type: 'expense', icon: 'Bus', color: '#6366f1' },
  { id: 'cat_taxi', name: 'Такси', type: 'expense', icon: 'Car', color: '#f59e0b' },
  { id: 'cat_shopping', name: 'Покупки', type: 'expense', icon: 'Tag', color: '#ec4899' },
  { id: 'cat_health', name: 'Здоровье', type: 'expense', icon: 'HeartPulse', color: '#ef4444' },
  { id: 'cat_family', name: 'Семья', type: 'expense', icon: 'Users', color: '#8b5cf6' },
  { id: 'cat_fun', name: 'Развлечения', type: 'expense', icon: 'Sparkles', color: '#14b8a6' },
  { id: 'cat_other_exp', name: 'Другое', type: 'expense', icon: 'MoreHorizontal', color: '#64748b' },
  { id: 'cat_salary', name: 'Зарплата', type: 'income', icon: 'Briefcase', color: '#10b981' },
  { id: 'cat_freelance', name: 'Доп. доход', type: 'income', icon: 'TrendingUp', color: '#0ea5e9' },
  { id: 'cat_other_inc', name: 'Прочие поступления', type: 'income', icon: 'PlusCircle', color: '#64748b' },
];

export function getTodayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().split('T')[0];
}

export const DEFAULT_RATES: CurrencyRate[] = [
  { code: 'RUB', rateToPrimary: 1, updatedAt: getTodayISO() },
  { code: 'USD', rateToPrimary: 92, updatedAt: getTodayISO() },
  { code: 'EUR', rateToPrimary: 100, updatedAt: getTodayISO() },
];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      for (const storeName of ALL_STORES) {
        if (!db.objectStoreNames.contains(storeName)) {
          const keyPath = storeName === 'rates' ? 'code' : 'id';
          db.createObjectStore(storeName, { keyPath });
        }
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllFromStore<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

export async function putToStore<T>(storeName: StoreName, item: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(item);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function deleteFromStore(storeName: StoreName, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function initDatabaseWithDefaults(): Promise<void> {
  const profiles = await getAllFromStore<UserProfile>('meta');
  if (profiles.length === 0) {
    await putToStore('meta', DEFAULT_PROFILE);
  }

  const categories = await getAllFromStore<FinanceCategory>('categories');
  if (categories.length === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await putToStore('categories', cat);
    }
  }

  const rates = await getAllFromStore<CurrencyRate>('rates');
  if (rates.length === 0) {
    for (const rate of DEFAULT_RATES) {
      await putToStore('rates', rate);
    }
  }
}

export async function exportFullBackup(): Promise<AppBackupPayload> {
  const [
    profiles,
    products,
    foodEntries,
    categories,
    rates,
    transactions,
    savingsGoals,
    tasks,
    notes,
    familyMembers,
    familyEvents,
    familyMemories,
    shoppingList,
  ] = await Promise.all([
    getAllFromStore<UserProfile>('meta'),
    getAllFromStore<FoodProduct>('products'),
    getAllFromStore<FoodEntry>('foodEntries'),
    getAllFromStore<FinanceCategory>('categories'),
    getAllFromStore<CurrencyRate>('rates'),
    getAllFromStore<FinanceTransaction>('transactions'),
    getAllFromStore<SavingsGoal>('savingsGoals'),
    getAllFromStore<TaskItem>('tasks'),
    getAllFromStore<NoteItem>('notes'),
    getAllFromStore<FamilyMember>('familyMembers'),
    getAllFromStore<FamilyEvent>('familyEvents'),
    getAllFromStore<FamilyMemory>('familyMemories'),
    getAllFromStore<ShoppingItem>('shoppingList'),
  ]);

  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    profile: profiles[0] || DEFAULT_PROFILE,
    products,
    foodEntries,
    categories,
    rates,
    transactions,
    savingsGoals,
    tasks,
    notes,
    familyMembers,
    familyEvents,
    familyMemories,
    shoppingList,
  };
}

export async function importFullBackup(payload: AppBackupPayload): Promise<void> {
  if (!payload || typeof payload !== 'object' || !payload.profile) {
    throw new Error('Некорректный формат файла резервной копии.');
  }

  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(ALL_STORES, 'readwrite');
    for (const storeName of ALL_STORES) {
      tx.objectStore(storeName).clear();
    }

    tx.objectStore('meta').put(payload.profile);
    (payload.products || []).forEach((item) => tx.objectStore('products').put(item));
    (payload.foodEntries || []).forEach((item) => tx.objectStore('foodEntries').put(item));
    (payload.categories || DEFAULT_CATEGORIES).forEach((item) => tx.objectStore('categories').put(item));
    (payload.rates || DEFAULT_RATES).forEach((item) => tx.objectStore('rates').put(item));
    (payload.transactions || []).forEach((item) => tx.objectStore('transactions').put(item));
    (payload.savingsGoals || []).forEach((item) => tx.objectStore('savingsGoals').put(item));
    (payload.tasks || []).forEach((item) => tx.objectStore('tasks').put(item));
    (payload.notes || []).forEach((item) => tx.objectStore('notes').put(item));
    (payload.familyMembers || []).forEach((item) => tx.objectStore('familyMembers').put(item));
    (payload.familyEvents || []).forEach((item) => tx.objectStore('familyEvents').put(item));
    (payload.familyMemories || []).forEach((item) => tx.objectStore('familyMemories').put(item));
    (payload.shoppingList || []).forEach((item) => tx.objectStore('shoppingList').put(item));

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
