export type TabId = 'home' | 'nutrition' | 'finance' | 'plans' | 'family';

export type CookingMethod =
  | 'raw'       // Сырой
  | 'boiled'    // Варёный
  | 'fried'     // Жареный
  | 'baked'     // Запечённый
  | 'stewed'    // Тушёный
  | 'grilled';  // На гриле

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface UserProfile {
  id: string;
  name: string;
  calorieGoal: number;
  proteinGoal: number;
  fatGoal: number;
  carbsGoal: number;
  primaryCurrency: string;
}

export interface FoodProduct {
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  cookingMethod: CookingMethod;
  /** true — точные данные из базы/упаковки; false — пользовательские значения */
  isVerifiedNutrition: boolean;
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbsPer100g: number;
  source: 'openfoodfacts' | 'custom' | 'builtin';
  createdAt: string;
}

export interface FoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  productId: string;
  productName: string;
  brand?: string;
  cookingMethod: CookingMethod;
  grams: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  createdAt: string;
}

export type TransactionType = 'income' | 'expense';

export interface FinanceCategory {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  isCustom?: boolean;
}

export interface CurrencyRate {
  code: string; // 'RUB', 'USD', 'EUR', etc.
  rateToPrimary: number; // Сколько единиц основной валюты за 1 единицу этой валюты
  updatedAt: string; // YYYY-MM-DD
}

export interface FinanceTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  rateToPrimary: number;
  rateDate: string;
  categoryId: string;
  date: string; // YYYY-MM-DD
  comment: string;
  createdAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskItem {
  id: string;
  title: string;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM
  priority: TaskPriority;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  tag?: string;
  updatedAt: string;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  birthDate?: string; // YYYY-MM-DD
  notes?: string;
}

export interface FamilyEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  memberId?: string;
  isRecurringYearly?: boolean;
  reminder?: boolean;
}

export interface FamilyMemory {
  id: string;
  title: string;
  caption: string;
  date: string; // YYYY-MM-DD
  photoDataUrl?: string; // Base64 или сжатое фото для хранения в IndexedDB
  createdAt: string;
}

export interface ShoppingItem {
  id: string;
  title: string;
  quantity?: string;
  bought: boolean;
  addedBy?: string;
}

export interface AppBackupPayload {
  version: number;
  exportedAt: string;
  profile: UserProfile;
  products: FoodProduct[];
  foodEntries: FoodEntry[];
  categories: FinanceCategory[];
  rates: CurrencyRate[];
  transactions: FinanceTransaction[];
  tasks: TaskItem[];
  notes: NoteItem[];
  familyMembers: FamilyMember[];
  familyEvents: FamilyEvent[];
  familyMemories: FamilyMemory[];
  shoppingList: ShoppingItem[];
}
