import React, { useMemo, useState } from 'react';
import {
  Search,
  ScanBarcode,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Copy,
  X,
  Utensils,
} from 'lucide-react';
import {
  CookingMethod,
  FoodEntry,
  FoodProduct,
  MealType,
  UserProfile,
} from './types';
import {
  COOKING_METHOD_LABELS,
  VERIFIED_BASE_PRODUCTS,
  calculateNutritionForGrams,
  lookupProductByBarcode,
  searchOnlineProducts,
} from './foodService';
import { BarcodeScannerModal } from './BarcodeScannerModal';

interface NutritionViewProps {
  profile: UserProfile;
  selectedDate: string;
  onChangeDate: (date: string) => void;
  entries: FoodEntry[];
  customProducts: FoodProduct[];
  onAddEntry: (entry: FoodEntry) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
  onSaveCustomProduct: (product: FoodProduct) => Promise<void>;
  onUpdateGoals: (goals: {
    calorieGoal: number;
    proteinGoal: number;
    fatGoal: number;
    carbsGoal: number;
  }) => Promise<void>;
}

const MEAL_SECTIONS: Array<{ id: MealType; title: string; subtitle: string }> = [
  { id: 'breakfast', title: 'Завтрак', subtitle: 'Энергия на утро' },
  { id: 'lunch', title: 'Обед', subtitle: 'Основной приём' },
  { id: 'dinner', title: 'Ужин', subtitle: 'Лёгкое завершение' },
  { id: 'snack', title: 'Перекусы', subtitle: 'В течение дня' },
];

function shiftDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const offset = dt.getTimezoneOffset();
  return new Date(dt.getTime() - offset * 60000).toISOString().split('T')[0];
}

function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
  });
}

export const NutritionView: React.FC<NutritionViewProps> = ({
  profile,
  selectedDate,
  onChangeDate,
  entries,
  customProducts,
  onAddEntry,
  onDeleteEntry,
  onSaveCustomProduct,
  onUpdateGoals,
}) => {
  const [activeMealModal, setActiveMealModal] = useState<MealType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlineResults, setOnlineResults] = useState<FoodProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<FoodProduct | null>(null);
  const [cookingMethod, setCookingMethod] = useState<CookingMethod>('raw');
  const [grams, setGrams] = useState<string>('150');

  const [overrideKcal, setOverrideKcal] = useState<string>('');
  const [overrideProtein, setOverrideProtein] = useState<string>('');
  const [overrideFat, setOverrideFat] = useState<string>('');
  const [overrideCarbs, setOverrideCarbs] = useState<string>('');

  const [createMode, setCreateMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newMethod, setNewMethod] = useState<CookingMethod>('raw');
  const [newKcal, setNewKcal] = useState('');
  const [newProtein, setNewProtein] = useState('');
  const [newFat, setNewFat] = useState('');
  const [newCarbs, setNewCarbs] = useState('');

  const [goalsModalOpen, setGoalsModalOpen] = useState(false);
  const [goalCals, setGoalCals] = useState(String(profile.calorieGoal));
  const [goalProt, setGoalProt] = useState(String(profile.proteinGoal));
  const [goalFat, setGoalFat] = useState(String(profile.fatGoal));
  const [goalCarbs, setGoalCarbs] = useState(String(profile.carbsGoal));

  const dayEntries = useMemo(
    () => entries.filter((e) => e.date === selectedDate),
    [entries, selectedDate]
  );

  const totals = useMemo(() => {
    return dayEntries.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        protein: Math.round((acc.protein + item.protein) * 10) / 10,
        fat: Math.round((acc.fat + item.fat) * 10) / 10,
        carbs: Math.round((acc.carbs + item.carbs) * 10) / 10,
      }),
      { calories: 0, protein: 0, fat: 0, carbs: 0 }
    );
  }, [dayEntries]);

  const remainingCalories = Math.max(0, profile.calorieGoal - totals.calories);
  const caloriePercent = Math.min(100, Math.round((totals.calories / Math.max(1, profile.calorieGoal)) * 100));

  const allLocalProducts = useMemo(
    () => [...customProducts, ...VERIFIED_BASE_PRODUCTS],
    [customProducts]
  );

  const filteredLocalProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allLocalProducts.slice(0, 12);
    return allLocalProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q))
    );
  }, [allLocalProducts, searchQuery]);

  const openAddFoodForMeal = (meal: MealType) => {
    setActiveMealModal(meal);
    setSelectedProduct(null);
    setCreateMode(false);
    setSearchQuery('');
    setOnlineResults([]);
    setSearchMessage(null);
  };

  const handleOnlineSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchMessage(null);
    try {
      const results = await searchOnlineProducts(searchQuery);
      setOnlineResults(results);
      if (results.length === 0) {
        setSearchMessage('В онлайн-базе ничего не найдено. Вы можете добавить продукт вручную.');
      }
    } catch {
      setSearchMessage('Ошибка сети при поиске. Проверьте интернет или добавьте продукт вручную.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleBarcodeDetected = async (code: string) => {
    setScannerOpen(false);
    setIsSearching(true);
    setSearchMessage(`Ищем штрихкод ${code}...`);

    const localMatch = allLocalProducts.find((p) => p.barcode === code);
    if (localMatch) {
      setIsSearching(false);
      setSearchMessage(null);
      selectProductForPortion(localMatch);
      return;
    }

    const found = await lookupProductByBarcode(code);
    setIsSearching(false);
    if (found) {
      setSearchMessage(null);
      selectProductForPortion(found);
    } else {
      setSearchMessage(`Товар со штрихкодом ${code} не найден в базе. Добавьте его вручную.`);
      setCreateMode(true);
    }
  };

  const selectProductForPortion = (product: FoodProduct) => {
    setSelectedProduct(product);
    setCookingMethod(product.cookingMethod);
    setGrams('150');
    setOverrideKcal(String(product.caloriesPer100g));
    setOverrideProtein(String(product.proteinPer100g));
    setOverrideFat(String(product.fatPer100g));
    setOverrideCarbs(String(product.carbsPer100g));
  };

  const resolvedProductForCooking = useMemo((): {
    product: FoodProduct;
    hasExactVerifiedData: boolean;
  } | null => {
    if (!selectedProduct) return null;

    if (selectedProduct.cookingMethod === cookingMethod) {
      return { product: selectedProduct, hasExactVerifiedData: true };
    }

    const baseTitle = selectedProduct.name.split('(')[0].trim().toLowerCase();
    const verifiedVariant = allLocalProducts.find(
      (p) =>
        p.cookingMethod === cookingMethod &&
        p.isVerifiedNutrition &&
        p.name.toLowerCase().includes(baseTitle)
    );

    if (verifiedVariant) {
      return { product: verifiedVariant, hasExactVerifiedData: true };
    }

    return {
      hasExactVerifiedData: false,
      product: {
        ...selectedProduct,
        cookingMethod,
        isVerifiedNutrition: false,
        caloriesPer100g: Math.max(0, Number(overrideKcal) || 0),
        proteinPer100g: Math.max(0, Number(overrideProtein) || 0),
        fatPer100g: Math.max(0, Number(overrideFat) || 0),
        carbsPer100g: Math.max(0, Number(overrideCarbs) || 0),
      },
    };
  }, [
    selectedProduct,
    cookingMethod,
    allLocalProducts,
    overrideKcal,
    overrideProtein,
    overrideFat,
    overrideCarbs,
  ]);

  const handleConfirmAddFood = async () => {
    if (!activeMealModal || !resolvedProductForCooking) return;
    const weight = Math.max(1, Number(grams) || 100);
    const prod = resolvedProductForCooking.product;
    const calc = calculateNutritionForGrams(prod, weight);

    const entry: FoodEntry = {
      id: `fe_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: selectedDate,
      mealType: activeMealModal,
      productId: prod.id,
      productName: prod.name,
      brand: prod.brand,
      cookingMethod: prod.cookingMethod,
      grams: weight,
      calories: calc.calories,
      protein: calc.protein,
      fat: calc.fat,
      carbs: calc.carbs,
      createdAt: new Date().toISOString(),
    };

    await onAddEntry(entry);
    setActiveMealModal(null);
    setSelectedProduct(null);
  };

  const handleCreateCustomProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const custom: FoodProduct = {
      id: `cust_${Date.now()}`,
      name: newName.trim(),
      brand: newBrand.trim() || undefined,
      cookingMethod: newMethod,
      isVerifiedNutrition: true,
      caloriesPer100g: Math.max(0, Number(newKcal) || 0),
      proteinPer100g: Math.max(0, Number(newProtein) || 0),
      fatPer100g: Math.max(0, Number(newFat) || 0),
      carbsPer100g: Math.max(0, Number(newCarbs) || 0),
      source: 'custom',
      createdAt: new Date().toISOString(),
    };

    await onSaveCustomProduct(custom);
    setCreateMode(false);
    setNewName('');
    setNewBrand('');
    setNewKcal('');
    setNewProtein('');
    setNewFat('');
    setNewCarbs('');
    selectProductForPortion(custom);
  };

  const handleRepeatPreviousMeal = async (mealType: MealType) => {
    const previousEntries = entries
      .filter((e) => e.mealType === mealType && e.date < selectedDate)
      .sort((a, b) => b.date.localeCompare(a.date));

    if (previousEntries.length === 0) return;
    const lastDate = previousEntries[0].date;
    const itemsToCopy = previousEntries.filter((e) => e.date === lastDate);

    for (const item of itemsToCopy) {
      await onAddEntry({
        ...item,
        id: `fe_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        date: selectedDate,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateGoals({
      calorieGoal: Math.max(800, Number(goalCals) || 2000),
      proteinGoal: Math.max(10, Number(goalProt) || 120),
      fatGoal: Math.max(10, Number(goalFat) || 65),
      carbsGoal: Math.max(10, Number(goalCarbs) || 220),
    });
    setGoalsModalOpen(false);
  };

  return (
    <div className="section-stack">
      <div className="date-switcher">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChangeDate(shiftDate(selectedDate, -1))}
          aria-label="Предыдущий день"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="date-label">{formatReadableDate(selectedDate)}</span>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChangeDate(shiftDate(selectedDate, 1))}
          aria-label="Следующий день"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="hero-card">
        <div className="hero-card-top">
          <div>
            <span className="eyebrow">Дневник питания</span>
            <h2 className="hero-number">{remainingCalories} ккал осталось</h2>
          </div>
          <button
            type="button"
            className="pill-btn"
            onClick={() => {
              setGoalCals(String(profile.calorieGoal));
              setGoalProt(String(profile.proteinGoal));
              setGoalFat(String(profile.fatGoal));
              setGoalCarbs(String(profile.carbsGoal));
              setGoalsModalOpen(true);
            }}
          >
            Цели
          </button>
        </div>

        <div className="progress-track-lg">
          <div className="progress-fill-accent" style={{ width: `${caloriePercent}%` }} />
        </div>

        <div className="stats-3-grid">
          <div className="stat-mini">
            <span className="stat-val">{totals.calories}</span>
            <span className="stat-lbl">Съедено</span>
          </div>
          <div className="stat-mini">
            <span className="stat-val">{profile.calorieGoal}</span>
            <span className="stat-lbl">Цель ккал</span>
          </div>
          <div className="stat-mini">
            <span className="stat-val">{caloriePercent}%</span>
            <span className="stat-lbl">Выполнено</span>
          </div>
        </div>

        <div className="macros-grid">
          <div className="macro-item">
            <div className="macro-head">
              <span>Белки</span>
              <strong>{totals.protein} / {profile.proteinGoal} г</strong>
            </div>
            <div className="progress-track-sm">
              <div
                className="progress-fill-protein"
                style={{ width: `${Math.min(100, Math.round((totals.protein / Math.max(1, profile.proteinGoal)) * 100))}%` }}
              />
            </div>
          </div>

          <div className="macro-item">
            <div className="macro-head">
              <span>Жиры</span>
              <strong>{totals.fat} / {profile.fatGoal} г</strong>
            </div>
            <div className="progress-track-sm">
              <div
                className="progress-fill-fat"
                style={{ width: `${Math.min(100, Math.round((totals.fat / Math.max(1, profile.fatGoal)) * 100))}%` }}
              />
            </div>
          </div>

          <div className="macro-item">
            <div className="macro-head">
              <span>Углеводы</span>
              <strong>{totals.carbs} / {profile.carbsGoal} г</strong>
            </div>
            <div className="progress-track-sm">
              <div
                className="progress-fill-carbs"
                style={{ width: `${Math.min(100, Math.round((totals.carbs / Math.max(1, profile.carbsGoal)) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {MEAL_SECTIONS.map((meal) => {
        const mealEntries = dayEntries.filter((e) => e.mealType === meal.id);
        const mealCalories = mealEntries.reduce((sum, item) => sum + item.calories, 0);
        const hasPrevious = entries.some((e) => e.mealType === meal.id && e.date < selectedDate);

        return (
          <div key={meal.id} className="surface-card">
            <div className="meal-header">
              <div>
                <h3 className="card-title">{meal.title}</h3>
                <p className="card-sub">
                  {mealEntries.length > 0 ? `${mealCalories} ккал` : meal.subtitle}
                </p>
              </div>
              <div className="meal-actions">
                {mealEntries.length === 0 && hasPrevious && (
                  <button
                    type="button"
                    className="ghost-btn-sm"
                    onClick={() => handleRepeatPreviousMeal(meal.id)}
                  >
                    <Copy size={14} />
                    <span>Повторить</span>
                  </button>
                )}
                <button
                  type="button"
                  className="add-circle-btn"
                  onClick={() => openAddFoodForMeal(meal.id)}
                  aria-label={`Добавить в ${meal.title}`}
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {mealEntries.length > 0 && (
              <div className="entry-list">
                {mealEntries.map((entry) => (
                  <div key={entry.id} className="entry-row">
                    <div className="entry-info">
                      <div className="entry-title">{entry.productName}</div>
                      <div className="entry-meta">
                        {entry.grams} г · {COOKING_METHOD_LABELS[entry.cookingMethod]} · Б {entry.protein} / Ж {entry.fat} / У {entry.carbs}
                      </div>
                    </div>
                    <div className="entry-right">
                      <span className="entry-kcal">{entry.calories} ккал</span>
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Удалить запись"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {activeMealModal && (
        <div className="modal-backdrop">
          <div className="modal-sheet modal-sheet-tall">
            <div className="modal-header">
              <div className="modal-title-row">
                <Utensils size={19} className="text-accent" />
                <h3>{MEAL_SECTIONS.find((m) => m.id === activeMealModal)?.title}</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setActiveMealModal(null)}
              >
                <X size={20} />
              </button>
            </div>

            {!selectedProduct && !createMode && (
              <>
                <form onSubmit={handleOnlineSearch} className="search-bar-group">
                  <div className="search-input-wrap">
                    <Search size={17} className="text-muted" />
                    <input
                      type="text"
                      placeholder="Поиск продуктов и брендов..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="search-input"
                    />
                  </div>
                  <button
                    type="button"
                    className="icon-square-btn"
                    onClick={() => setScannerOpen(true)}
                    title="Сканер штрихкода"
                  >
                    <ScanBarcode size={20} />
                  </button>
                  <button type="submit" className="primary-btn" disabled={isSearching}>
                    {isSearching ? '...' : 'Найти'}
                  </button>
                </form>

                <div className="quick-actions-strip">
                  <button
                    type="button"
                    className="outline-chip-btn"
                    onClick={() => setCreateMode(true)}
                  >
                    <Plus size={15} />
                    <span>Создать свой продукт</span>
                  </button>
                </div>

                {searchMessage && <p className="info-banner">{searchMessage}</p>}

                <div className="scroll-list">
                  {onlineResults.length > 0 && (
                    <div className="list-group">
                      <div className="list-group-title">Результаты из интернета</div>
                      {onlineResults.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          className="product-pick-row"
                          onClick={() => selectProductForPortion(prod)}
                        >
                          <div>
                            <div className="pick-name">{prod.name}</div>
                            <div className="pick-sub">
                              {prod.brand ? `${prod.brand} · ` : ''}Б {prod.proteinPer100g} / Ж{' '}
                              {prod.fatPer100g} / У {prod.carbsPer100g} на 100 г
                            </div>
                          </div>
                          <span className="pick-kcal">{prod.caloriesPer100g} ккал</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="list-group">
                    <div className="list-group-title">Проверенные и мои продукты</div>
                    {filteredLocalProducts.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        className="product-pick-row"
                        onClick={() => selectProductForPortion(prod)}
                      >
                        <div>
                          <div className="pick-name">{prod.name}</div>
                          <div className="pick-sub">
                            {COOKING_METHOD_LABELS[prod.cookingMethod]} · Б{' '}
                            {prod.proteinPer100g} / Ж {prod.fatPer100g} / У {prod.carbsPer100g}
                          </div>
                        </div>
                        <span className="pick-kcal">{prod.caloriesPer100g} ккал</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {selectedProduct && resolvedProductForCooking && (
              <div className="portion-editor">
                <button
                  type="button"
                  className="back-link-btn"
                  onClick={() => setSelectedProduct(null)}
                >
                  ← Назад к поиску
                </button>

                <div className="selected-product-head">
                  <h4>{selectedProduct.name}</h4>
                  {selectedProduct.brand && (
                    <span className="badge-neutral">{selectedProduct.brand}</span>
                  )}
                </div>

                <label className="field-label">Способ приготовления</label>
                <div className="chips-wrap">
                  {(Object.keys(COOKING_METHOD_LABELS) as CookingMethod[]).map((methodItem) => (
                    <button
                      key={methodItem}
                      type="button"
                      className={`chip-select ${cookingMethod === methodItem ? 'active' : ''}`}
                      onClick={() => setCookingMethod(methodItem)}
                    >
                      {COOKING_METHOD_LABELS[methodItem]}
                    </button>
                  ))}
                </div>

                {resolvedProductForCooking.hasExactVerifiedData ? (
                  <div className="verified-notice">
                    <CheckCircle2 size={16} />
                    <span>Точные значения КБЖУ для выбранного состояния</span>
                  </div>
                ) : (
                  <div className="warning-box">
                    <div className="warning-head">
                      <AlertTriangle size={16} />
                      <span>
                        Нет точных данных для способа «{COOKING_METHOD_LABELS[cookingMethod]}».
                        Укажите реальные значения на 100 г:
                      </span>
                    </div>
                    <div className="grid-4-inputs">
                      <div>
                        <small>Ккал</small>
                        <input
                          type="number"
                          step="0.1"
                          value={overrideKcal}
                          onChange={(e) => setOverrideKcal(e.target.value)}
                          className="text-input-sm"
                        />
                      </div>
                      <div>
                        <small>Белки</small>
                        <input
                          type="number"
                          step="0.1"
                          value={overrideProtein}
                          onChange={(e) => setOverrideProtein(e.target.value)}
                          className="text-input-sm"
                        />
                      </div>
                      <div>
                        <small>Жиры</small>
                        <input
                          type="number"
                          step="0.1"
                          value={overrideFat}
                          onChange={(e) => setOverrideFat(e.target.value)}
                          className="text-input-sm"
                        />
                      </div>
                      <div>
                        <small>Углев.</small>
                        <input
                          type="number"
                          step="0.1"
                          value={overrideCarbs}
                          onChange={(e) => setOverrideCarbs(e.target.value)}
                          className="text-input-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <label className="field-label">Вес порции (граммов)</label>
                <div className="grams-row">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={grams}
                    onChange={(e) => setGrams(e.target.value)}
                    className="text-input grams-input"
                  />
                  <div className="quick-grams">
                    {[50, 100, 150, 200, 250].map((w) => (
                      <button
                        key={w}
                        type="button"
                        className="chip-select"
                        onClick={() => setGrams(String(w))}
                      >
                        {w} г
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const calc = calculateNutritionForGrams(
                    resolvedProductForCooking.product,
                    Number(grams) || 0
                  );
                  return (
                    <div className="calc-preview-card">
                      <div className="calc-kcal">
                        <Flame size={18} className="text-accent" />
                        <strong>{calc.calories} ккал</strong>
                      </div>
                      <div className="calc-macros">
                        <span>Белки: {calc.protein} г</span>
                        <span>Жиры: {calc.fat} г</span>
                        <span>Углеводы: {calc.carbs} г</span>
                      </div>
                    </div>
                  );
                })()}

                <button
                  type="button"
                  className="primary-btn-full"
                  onClick={handleConfirmAddFood}
                >
                  Добавить в дневник
                </button>
              </div>
            )}

            {createMode && (
              <form onSubmit={handleCreateCustomProduct} className="portion-editor">
                <button
                  type="button"
                  className="back-link-btn"
                  onClick={() => setCreateMode(false)}
                >
                  ← Назад к поиску
                </button>

                <h4>Новый продукт (на 100 г)</h4>

                <input
                  type="text"
                  required
                  placeholder="Название продукта *"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="text-input"
                />
                <input
                  type="text"
                  placeholder="Бренд или магазин (необязательно)"
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  className="text-input"
                />

                <label className="field-label">Состояние продукта</label>
                <select
                  value={newMethod}
                  onChange={(e) => setNewMethod(e.target.value as CookingMethod)}
                  className="text-input"
                >
                  {(Object.keys(COOKING_METHOD_LABELS) as CookingMethod[]).map((m) => (
                    <option key={m} value={m}>
                      {COOKING_METHOD_LABELS[m]}
                    </option>
                  ))}
                </select>

                <div className="grid-2-inputs">
                  <div>
                    <label className="field-label">Калории (ккал) *</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={newKcal}
                      onChange={(e) => setNewKcal(e.target.value)}
                      className="text-input"
                    />
                  </div>
                  <div>
                    <label className="field-label">Белки (г) *</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={newProtein}
                      onChange={(e) => setNewProtein(e.target.value)}
                      className="text-input"
                    />
                  </div>
                  <div>
                    <label className="field-label">Жиры (г) *</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={newFat}
                      onChange={(e) => setNewFat(e.target.value)}
                      className="text-input"
                    />
                  </div>
                  <div>
                    <label className="field-label">Углеводы (г) *</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={newCarbs}
                      onChange={(e) => setNewCarbs(e.target.value)}
                      className="text-input"
                    />
                  </div>
                </div>

                <button type="submit" className="primary-btn full-width">
                  Сохранить и выбрать порцию
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {goalsModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Дневные цели питания</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setGoalsModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveGoals} className="portion-editor">
              <div className="grid-2-inputs">
                <div>
                  <label className="field-label">Калории (ккал)</label>
                  <input
                    type="number"
                    required
                    value={goalCals}
                    onChange={(e) => setGoalCals(e.target.value)}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Белки (г)</label>
                  <input
                    type="number"
                    required
                    value={goalProt}
                    onChange={(e) => setGoalProt(e.target.value)}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Жиры (г)</label>
                  <input
                    type="number"
                    required
                    value={goalFat}
                    onChange={(e) => setGoalFat(e.target.value)}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Углеводы (г)</label>
                  <input
                    type="number"
                    required
                    value={goalCarbs}
                    onChange={(e) => setGoalCarbs(e.target.value)}
                    className="text-input"
                  />
                </div>
              </div>
              <button type="submit" className="primary-btn full-width">
                Сохранить цели
              </button>
            </form>
          </div>
        </div>
      )}

      {scannerOpen && (
        <BarcodeScannerModal
          onDetected={handleBarcodeDetected}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </div>
  );
};
