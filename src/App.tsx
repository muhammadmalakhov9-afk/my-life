import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Home,
  Utensils,
  Wallet,
  CalendarCheck,
  Users,
  Settings,
  Plus,
  Check,
  Download,
  Upload,
  X,
  ShoppingCart,
  Flame,
  PiggyBank,
} from 'lucide-react';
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
  TabId,
  TaskItem,
  UserProfile,
} from './types';
import {
  DEFAULT_PROFILE,
  deleteFromStore,
  exportFullBackup,
  getAllFromStore,
  getTodayISO,
  importFullBackup,
  initDatabaseWithDefaults,
  putToStore,
} from './db';
import { NutritionView } from './NutritionView';
import { FinanceView } from './FinanceView';
import { PlansView } from './PlansView';
import { FamilyView } from './FamilyView';

function getWeekDays(selectedIso: string) {
  const [y, m, d] = selectedIso.split('-').map(Number);
  const current = new Date(y, m - 1, d);
  const dayOfWeek = (current.getDay() + 6) % 7; // 0 = Пн
  const monday = new Date(y, m - 1, d - dayOfWeek);
  const names = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const offset = dt.getTimezoneOffset();
    const iso = new Date(dt.getTime() - offset * 60000).toISOString().split('T')[0];
    return {
      iso,
      dayName: names[i],
      dayNum: dt.getDate(),
    };
  });
}

function formatHeaderDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  });
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());
  const [isReady, setIsReady] = useState(false);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [products, setProducts] = useState<FoodProduct[]>([]);
  const [foodEntries, setFoodEntries] = useState<FoodEntry[]>([]);
  const [categories, setCategories] = useState<FinanceCategory[]>([]);
  const [rates, setRates] = useState<CurrencyRate[]>([]);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [familyEvents, setFamilyEvents] = useState<FamilyEvent[]>([]);
  const [familyMemories, setFamilyMemories] = useState<FamilyMemory[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCurrency, setEditCurrency] = useState('RUB');
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAllData = async () => {
    await initDatabaseWithDefaults();
    const [
      profList,
      prodList,
      feList,
      catList,
      rateList,
      txList,
      savList,
      taskList,
      noteList,
      memList,
      evList,
      mryList,
      shopList,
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

    setProfile(profList[0] || DEFAULT_PROFILE);
    setProducts(prodList);
    setFoodEntries(feList);
    setCategories(catList);
    setRates(rateList);
    setTransactions(txList);
    setSavingsGoals(savList);
    setTasks(taskList);
    setNotes(noteList);
    setFamilyMembers(memList);
    setFamilyEvents(evList);
    setFamilyMemories(mryList);
    setShoppingList(shopList);
    setIsReady(true);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const dayNutrition = useMemo(() => {
    const list = foodEntries.filter((e) => e.date === selectedDate);
    return list.reduce(
      (acc, e) => ({
        calories: acc.calories + e.calories,
        protein: Math.round((acc.protein + e.protein) * 10) / 10,
        fat: Math.round((acc.fat + e.fat) * 10) / 10,
        carbs: Math.round((acc.carbs + e.carbs) * 10) / 10,
      }),
      { calories: 0, protein: 0, fat: 0, carbs: 0 }
    );
  }, [foodEntries, selectedDate]);

  const financeSummary = useMemo(() => {
    let totalPrimary = 0;
    let dayExpensePrimary = 0;

    for (const tx of transactions) {
      const converted = tx.amount * tx.rateToPrimary;
      if (tx.type === 'income') {
        totalPrimary += converted;
      } else {
        totalPrimary -= converted;
        if (tx.date === selectedDate) {
          dayExpensePrimary += converted;
        }
      }
    }

    const totalSavingsPrimary = savingsGoals.reduce((sum, goal) => {
      const rate = rates.find((r) => r.code === goal.currency)?.rateToPrimary || 1;
      return sum + goal.currentAmount * rate;
    }, 0);

    return {
      balance: Math.round(totalPrimary),
      dayExpense: Math.round(dayExpensePrimary),
      savingsTotal: Math.round(totalSavingsPrimary),
      topGoal: savingsGoals[0] || null,
    };
  }, [transactions, selectedDate, savingsGoals, rates]);

  const activeTasks = useMemo(
    () => tasks.filter((t) => !t.completed).slice(0, 3),
    [tasks]
  );

  const openShoppingCount = useMemo(
    () => shoppingList.filter((s) => !s.bought).length,
    [shoppingList]
  );

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);

  const handleToggleTaskFromHome = async (task: TaskItem) => {
    const updated: TaskItem = {
      ...task,
      completed: !task.completed,
      completedAt: !task.completed ? new Date().toISOString() : undefined,
    };
    await putToStore('tasks', updated);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
  };

  const handleSaveProfileSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...profile,
      name: editName.trim() || 'Мой профиль',
      primaryCurrency: editCurrency,
    };
    await putToStore('meta', updated);
    setProfile(updated);
    setSettingsOpen(false);
  };

  const handleDownloadBackup = async () => {
    const payload = await exportFullBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-life-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Файл резервной копии сохранён.');
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppBackupPayload;
      await importFullBackup(parsed);
      await loadAllData();
      setBackupNotice('Данные успешно восстановлены из файла!');
    } catch {
      setBackupNotice('Ошибка: не удалось прочитать файл резервной копии.');
    }
  };

  if (!isReady) {
    return (
      <div className="app-shell">
        <p className="empty-hint">Загрузка MY LIFE...</p>
      </div>
    );
  }

  const calPct = Math.min(100, Math.round((dayNutrition.calories / Math.max(1, profile.calorieGoal)) * 100));
  const remCalories = Math.max(0, profile.calorieGoal - dayNutrition.calories);
  const ringRadius = 48;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (calPct / 100) * ringCircumference;

  return (
    <div className="app-shell">
      {activeTab === 'home' && (
        <div className="section-stack">
          {/* Header */}
          <div className="of-header">
            <div>
              <div className="of-kicker">{formatHeaderDate(selectedDate)}</div>
              <h1 className="of-title">{profile.name}</h1>
            </div>
            <button
              type="button"
              className="of-avatar-btn"
              onClick={() => {
                setEditName(profile.name);
                setEditCurrency(profile.primaryCurrency);
                setBackupNotice(null);
                setSettingsOpen(true);
              }}
              aria-label="Настройки"
            >
              <Settings size={19} />
            </button>
          </div>

          {/* OnlyFits Horizontal Week Strip */}
          <div className="week-strip">
            {weekDays.map((day) => (
              <button
                key={day.iso}
                type="button"
                className={`week-pill ${day.iso === selectedDate ? 'active' : ''}`}
                onClick={() => setSelectedDate(day.iso)}
              >
                <span className="week-pill-day">{day.dayName}</span>
                <span className="week-pill-num">{day.dayNum}</span>
              </button>
            ))}
          </div>

          {/* YAZIO + OnlyFits Hero Nutrition Ring Card */}
          <div className="of-hero-card" onClick={() => setActiveTab('nutrition')}>
            <div className="of-card-top">
              <span className="of-card-label">Энергия и питание</span>
              <span className="of-badge-lime">{remCalories} ккал осталось</span>
            </div>

            <div className="of-ring-layout">
              <div className="of-ring-wrap">
                <svg width="116" height="116" viewBox="0 0 116 116">
                  <circle
                    cx="58"
                    cy="58"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="58"
                    cy="58"
                    r={ringRadius}
                    fill="none"
                    stroke="#a3e635"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 58 58)"
                  />
                </svg>
                <div className="of-ring-center">
                  <span className="of-ring-val">{dayNutrition.calories}</span>
                  <span className="of-ring-sub">из {profile.calorieGoal}</span>
                </div>
              </div>

              <div className="of-macros-col">
                <div className="of-macro-row">
                  <div className="of-macro-labels">
                    <span>Белки</span>
                    <strong>{dayNutrition.protein} / {profile.proteinGoal} г</strong>
                  </div>
                  <div className="of-bar-bg">
                    <div
                      className="of-bar-fill"
                      style={{
                        width: `${Math.min(100, Math.round((dayNutrition.protein / Math.max(1, profile.proteinGoal)) * 100))}%`,
                        background: '#a3e635',
                      }}
                    />
                  </div>
                </div>

                <div className="of-macro-row">
                  <div className="of-macro-labels">
                    <span>Жиры</span>
                    <strong>{dayNutrition.fat} / {profile.fatGoal} г</strong>
                  </div>
                  <div className="of-bar-bg">
                    <div
                      className="of-bar-fill"
                      style={{
                        width: `${Math.min(100, Math.round((dayNutrition.fat / Math.max(1, profile.fatGoal)) * 100))}%`,
                        background: '#38bdf8',
                      }}
                    />
                  </div>
                </div>

                <div className="of-macro-row">
                  <div className="of-macro-labels">
                    <span>Углеводы</span>
                    <strong>{dayNutrition.carbs} / {profile.carbsGoal} г</strong>
                  </div>
                  <div className="of-bar-bg">
                    <div
                      className="of-bar-fill"
                      style={{
                        width: `${Math.min(100, Math.round((dayNutrition.carbs / Math.max(1, profile.carbsGoal)) * 100))}%`,
                        background: '#c084fc',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bento Grid: Balance & Savings */}
          <div className="bento-grid">
            <button
              type="button"
              className="bento-card"
              onClick={() => setActiveTab('finance')}
            >
              <div className="bento-head">
                <span>Баланс</span>
                <Wallet size={15} className="text-accent" />
              </div>
              <div className="bento-amount">
                {financeSummary.balance.toLocaleString('ru-RU')} {profile.primaryCurrency}
              </div>
              <div className="bento-foot">
                <span>Расход</span>
                <span className="text-expense">
                  -{financeSummary.dayExpense.toLocaleString('ru-RU')} {profile.primaryCurrency}
                </span>
              </div>
            </button>

            <button
              type="button"
              className="bento-card savings"
              onClick={() => setActiveTab('finance')}
            >
              <div className="bento-head">
                <span className="text-gold">Накопления</span>
                <PiggyBank size={15} className="text-gold" />
              </div>
              <div className="bento-amount">
                {financeSummary.savingsTotal.toLocaleString('ru-RU')} {profile.primaryCurrency}
              </div>
              <div className="bento-foot">
                <span>{financeSummary.topGoal ? financeSummary.topGoal.title : 'Копилки'}</span>
                <span className="text-gold">
                  {financeSummary.topGoal
                    ? `${Math.min(100, Math.round((financeSummary.topGoal.currentAmount / Math.max(1, financeSummary.topGoal.targetAmount)) * 100))}%`
                    : 'Открыть'}
                </span>
              </div>
            </button>
          </div>

          {/* Quick 1-Tap Action Buttons */}
          <div className="quick-dock">
            <button
              type="button"
              className="quick-action-btn primary"
              onClick={() => setActiveTab('nutrition')}
            >
              <Flame size={16} />
              <span>Записать еду</span>
            </button>
            <button
              type="button"
              className="quick-action-btn"
              onClick={() => setActiveTab('finance')}
            >
              <Plus size={16} />
              <span>Операция</span>
            </button>
          </div>

          {/* Tasks Today Card */}
          <div className="surface-card">
            <div className="card-header-row">
              <h3 className="card-title">Фокус дня</h3>
              <button type="button" className="pill-btn" onClick={() => setActiveTab('plans')}>
                Все планы
              </button>
            </div>
            {activeTasks.length === 0 ? (
              <p className="empty-hint">Активных задач нет — добавьте цели в разделе Планы.</p>
            ) : (
              <div className="compact-list">
                {activeTasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="task-check-row"
                    onClick={() => handleToggleTaskFromHome(t)}
                  >
                    <span className={`task-circle ${t.completed ? 'done' : ''}`}>
                      {t.completed && <Check size={13} />}
                    </span>
                    <span className="compact-title">{t.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Family & Shopping Card */}
          <div className="surface-card">
            <div className="card-header-row">
              <h3 className="card-title">Семья и покупки</h3>
              <button type="button" className="pill-btn" onClick={() => setActiveTab('family')}>
                Открыть
              </button>
            </div>
            <div className="compact-row" onClick={() => setActiveTab('family')}>
              <div className="row-actions">
                <ShoppingCart size={16} className="text-accent" />
                <span className="compact-title">Список покупок</span>
              </div>
              <span className="compact-badge">
                {openShoppingCount > 0 ? `${openShoppingCount} поз.` : 'Всё куплено'}
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'nutrition' && (
        <NutritionView
          profile={profile}
          selectedDate={selectedDate}
          onChangeDate={setSelectedDate}
          entries={foodEntries}
          customProducts={products}
          onAddEntry={async (entry) => {
            await putToStore('foodEntries', entry);
            setFoodEntries((prev) => [...prev, entry]);
          }}
          onDeleteEntry={async (id) => {
            await deleteFromStore('foodEntries', id);
            setFoodEntries((prev) => prev.filter((e) => e.id !== id));
          }}
          onSaveCustomProduct={async (prod) => {
            await putToStore('products', prod);
            setProducts((prev) => [prod, ...prev]);
          }}
          onUpdateGoals={async (goals) => {
            const updated = { ...profile, ...goals };
            await putToStore('meta', updated);
            setProfile(updated);
          }}
        />
      )}

      {activeTab === 'finance' && (
        <FinanceView
          primaryCurrency={profile.primaryCurrency}
          categories={categories}
          rates={rates}
          transactions={transactions}
          savingsGoals={savingsGoals}
          onAddTransaction={async (tx) => {
            await putToStore('transactions', tx);
            setTransactions((prev) => [...prev, tx]);
          }}
          onDeleteTransaction={async (id) => {
            await deleteFromStore('transactions', id);
            setTransactions((prev) => prev.filter((t) => t.id !== id));
          }}
          onSaveCategory={async (cat) => {
            await putToStore('categories', cat);
            setCategories((prev) => [...prev, cat]);
          }}
          onUpdateRate={async (rate) => {
            await putToStore('rates', rate);
            setRates((prev) => {
              const exists = prev.some((r) => r.code === rate.code);
              return exists ? prev.map((r) => (r.code === rate.code ? rate : r)) : [...prev, rate];
            });
          }}
          onSaveSavingsGoal={async (goal) => {
            await putToStore('savingsGoals', goal);
            setSavingsGoals((prev) => {
              const exists = prev.some((g) => g.id === goal.id);
              return exists ? prev.map((g) => (g.id === goal.id ? goal : g)) : [...prev, goal];
            });
          }}
          onDeleteSavingsGoal={async (id) => {
            await deleteFromStore('savingsGoals', id);
            setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
          }}
        />
      )}

      {activeTab === 'plans' && (
        <PlansView
          tasks={tasks}
          notes={notes}
          onSaveTask={async (task) => {
            await putToStore('tasks', task);
            setTasks((prev) => {
              const exists = prev.some((t) => t.id === task.id);
              return exists ? prev.map((t) => (t.id === task.id ? task : t)) : [task, ...prev];
            });
          }}
          onDeleteTask={async (id) => {
            await deleteFromStore('tasks', id);
            setTasks((prev) => prev.filter((t) => t.id !== id));
          }}
          onSaveNote={async (note) => {
            await putToStore('notes', note);
            setNotes((prev) => {
              const exists = prev.some((n) => n.id === note.id);
              return exists ? prev.map((n) => (n.id === note.id ? note : n)) : [note, ...prev];
            });
          }}
          onDeleteNote={async (id) => {
            await deleteFromStore('notes', id);
            setNotes((prev) => prev.filter((n) => n.id !== id));
          }}
        />
      )}

      {activeTab === 'family' && (
        <FamilyView
          members={familyMembers}
          events={familyEvents}
          memories={familyMemories}
          shoppingList={shoppingList}
          onSaveMember={async (m) => {
            await putToStore('familyMembers', m);
            setFamilyMembers((prev) => [...prev, m]);
          }}
          onDeleteMember={async (id) => {
            await deleteFromStore('familyMembers', id);
            setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
          }}
          onSaveEvent={async (ev) => {
            await putToStore('familyEvents', ev);
            setFamilyEvents((prev) => [...prev, ev]);
          }}
          onDeleteEvent={async (id) => {
            await deleteFromStore('familyEvents', id);
            setFamilyEvents((prev) => prev.filter((e) => e.id !== id));
          }}
          onSaveMemory={async (mem) => {
            await putToStore('familyMemories', mem);
            setFamilyMemories((prev) => [mem, ...prev]);
          }}
          onDeleteMemory={async (id) => {
            await deleteFromStore('familyMemories', id);
            setFamilyMemories((prev) => prev.filter((m) => m.id !== id));
          }}
          onSaveShoppingItem={async (item) => {
            await putToStore('shoppingList', item);
            setShoppingList((prev) => {
              const exists = prev.some((i) => i.id === item.id);
              return exists ? prev.map((i) => (i.id === item.id ? item : i)) : [item, ...prev];
            });
          }}
          onDeleteShoppingItem={async (id) => {
            await deleteFromStore('shoppingList', id);
            setShoppingList((prev) => prev.filter((i) => i.id !== id));
          }}
        />
      )}

      {/* Floating Glass Bottom Navigation */}
      <nav className="bottom-nav" aria-label="Основная навигация">
        <button
          type="button"
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          <Home size={19} />
          <span>Главная</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'nutrition' ? 'active' : ''}`}
          onClick={() => setActiveTab('nutrition')}
        >
          <Utensils size={19} />
          <span>Питание</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'finance' ? 'active' : ''}`}
          onClick={() => setActiveTab('finance')}
        >
          <Wallet size={19} />
          <span>Финансы</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'plans' ? 'active' : ''}`}
          onClick={() => setActiveTab('plans')}
        >
          <CalendarCheck size={19} />
          <span>Планы</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'family' ? 'active' : ''}`}
          onClick={() => setActiveTab('family')}
        >
          <Users size={19} />
          <span>Семья</span>
        </button>
      </nav>

      {/* Settings & Backup Modal */}
      {settingsOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Настройки и копии</h3>
              <button type="button" className="icon-btn" onClick={() => setSettingsOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfileSettings} className="settings-stack">
              <label className="field-label">Ваше имя</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="text-input"
              />

              <label className="field-label">Основная валюта</label>
              <select
                value={editCurrency}
                onChange={(e) => setEditCurrency(e.target.value)}
                className="text-input"
              >
                <option value="RUB">RUB — Российский рубль</option>
                <option value="USD">USD — Доллар США</option>
                <option value="EUR">EUR — Евро</option>
                <option value="KZT">KZT — Тенге</option>
                <option value="AED">AED — Дирхам ОАЭ</option>
              </select>

              <button type="submit" className="primary-btn-full">
                Сохранить настройки
              </button>
            </form>

            <div className="settings-stack">
              <label className="field-label">Резервная копия (в телефон / iCloud)</label>
              <button type="button" className="outline-chip-btn" onClick={handleDownloadBackup}>
                <Download size={16} />
                <span>Скачать резервную копию</span>
              </button>

              <button
                type="button"
                className="outline-chip-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={16} />
                <span>Восстановить из файла</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportBackupFile}
                style={{ display: 'none' }}
              />

              {backupNotice && <p className="info-banner">{backupNotice}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
