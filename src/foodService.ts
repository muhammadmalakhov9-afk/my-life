export type TabId = 'home' | 'nutrition' | 'finance' | 'plans' | 'family';

export type CookingMethod =
  | 'raw'
  | 'boiled'
  | 'fried'
  | 'baked'
  | 'stewed'
  | 'grilled';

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
  date: string;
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
  code: string;
  rateToPrimary: number;
  updatedAt: string;
}

export interface FinanceTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  rateToPrimary: number;
  rateDate: string;
  categoryId: string;
  date: string;
  comment: string;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  deadline?: string;
  color: string;
  createdAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskItem {
  id: string;
  title: string;
  dueDate?: string;
  dueTime?: string;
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
  birthDate?: string;
  notes?: string;
}

export interface FamilyEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  memberId?: string;
  isRecurringYearly?: boolean;
  reminder?: boolean;
}

export interface FamilyMemory {
  id: string;
  title: string;
  caption: string;
  date: string;
  photoDataUrl?: string;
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
  savingsGoals?: SavingsGoal[];
  tasks: TaskItem[];
  notes: NoteItem[];
  familyMembers: FamilyMember[];
  familyEvents: FamilyEvent[];
  familyMemories: FamilyMemory[];
  shoppingList: ShoppingItem[];
}
