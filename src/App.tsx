import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Home,
  Utensils,
  Wallet,
  CalendarCheck,
  Users,
  Settings,
  Download,
  Upload,
  CheckCircle2,
  Circle,
  Flame,
  PiggyBank,
  ShoppingCart,
  Cake,
  X,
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

const NAV_TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'home', label: 'Главная', icon: <Home size={20} /> },
  { id: 'nutrition', label: 'Питание', icon: <Utensils size={20} /> },
  { id: 'finance', label: 'Финансы', icon: <Wallet size={20} /> },
  { id: 'plans', label: 'Планы', icon: <CalendarCheck size={20} /> },
  { id: 'family', label: 'Семья', icon: <Users size={20} /> },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [isReady, setIsReady] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [customProducts, setCustomProducts] = useState<FoodProduct[]>([]);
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
  const [profileName, setProfileName] = useState(DEFAULT_PROFILE.name);
  const [primaryCurrency, setPrimaryCurrency] = useState(DEFAULT_PROFILE.primaryCurrency);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAllData = useCallback(async () => {
    await initDatabaseWithDefaults();
    const [
      profiles,
      prods,
      fEntries,
      cats,
      rList,
      txs,
      sGoals,
      tList,
      nList,
      fMembers,
      fEvents,
      fMemories,
      sList,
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

    const currentProf = profiles[0] || DEFAULT_PROFILE;
    setProfile(currentProf);
    setProfileName(currentProf.name);
    setPrimaryCurrency(currentProf.primaryCurrency);
    setCustomProducts(prods);
    setFoodEntries(fEntries);
    setCategories(cats);
    setRates(rList);
    setTransactions(txs);
    setSavingsGoals(sGoals);
    setTasks(tList);
    setNotes(nList);
    setFamilyMembers(fMembers);
    setFamilyEvents(fEvents);
    setFamilyMemories(fMemories);
    setShoppingList(sList);
    setIsReady(true);
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Сводки для Главного экрана (Dashboard)
  const todayISO = getTodayISO();

  const todayNutrition = useMemo(() => {
    const todayFood = foodEntries.filter((e) => e.date === todayISO);
    const calories = todayFood.reduce((sum, e) => sum + e.calories, 0);
    const protein = Math.round(todayFood.reduce((sum, e) => sum + e.protein, 0) * 10) / 10;
    return { calories, protein };
  }, [foodEntries, todayISO]);

  const todayExpenses = useMemo(() => {
    const todayTx = transactions.filter((t) => t.date === todayISO && t.type === 'expense');
    const sum = todayTx.reduce(
      (acc, t) => acc + t.amount * (t.currency === profile.primaryCurrency ? 1 : t.rateToPrimary),
      0
    );
    return Math.round(sum);
  }, [transactions, todayISO, profile.primaryCurrency]);

  const totalSavingsPrimary = useMemo(() => {
    const sum = savingsGoals.reduce((acc, g) => {
      const rate =
        g.currency === profile.primaryCurrency
          ? 1
          : rates.find((r) => r.code === g.currency)?.rateToPrimary || 1;
      return acc + g.currentAmount * rate;
    }, 0);
    return Math.round(sum);
  }, [savingsGoals, profile.primaryCurrency, rates]);

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => !t.completed)
      .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
      .slice(0, 4);
  }, [tasks]);

  const upcomingBirthdays = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return familyMembers
      .filter((m) => m.birthDate)
      .map((m) => {
        const [, mm, dd] = (m.birthDate || '').split('-').map(Number);
        let nextBday = new Date(now.getFullYear(), mm - 1, dd);
        if (nextBday < todayStart) {
          nextBday = new Date(now.getFullYear() + 1, mm - 1, dd);
        }
        const daysLeft = Math.round((nextBday.getTime() - todayStart.getTime()) / 86400000);
        return { ...m, daysLeft };
      })
      .filter((m) => m.daysLeft <= 30)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [familyMembers]);

  const unboughtItemsCount = useMemo(
    () => shoppingList.filter((i) => !i.bought).length,
    [shoppingList]
  );

  // Обработчики профиля и бэкапа
  const handleSaveProfileSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...profile,
      name: profileName.trim() || 'Мой профиль',
      primaryCurrency: primaryCurrency.toUpperCase(),
    };
    await putToStore('meta', updated);
    setProfile(updated);
    setSettingsOpen(false);
  };

  const handleExportBackup = async () => {
    try {
      const payload = await exportFullBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-life-backup-${getTodayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupStatus('Резервная копия успешно сохранена в файл.');
    } catch {
      setBackupStatus('Ошибка при создании резервной копии.');
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppBackupPayload;
      await importFullBackup(parsed);
      await loadAllData();
      setBackupStatus('Данные успешно восстановлены из файла!');
    } catch {
      setBackupStatus('Не удалось прочитать файл резервной копии.');
    }
    e.target.value = '';
  };

  if (!isReady) {
    return (
      <div className="splash-screen">
        <div className="splash-logo">MY LIFE</div>
        <p>Загрузка личного пространства...</p>
      </div>
    );
  }

  const formattedHeaderDate = new Date().toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <span className="top-date">{formattedHeaderDate}</span>
          <h1 className="app-brand-title">
            {activeTab === 'home'
              ? `Привет, ${profile.name}`
              : NAV_TABS.find((t) => t.id === activeTab)?.label}
          </h1>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setBackupStatus(null);
            setSettingsOpen(true);
          }}
          aria-label="Настройки"
        >
          <Settings size={20} />
        </button>
      </header>

      <main className="main-content">
        {activeTab === 'home' && (
          <div className="section-stack">
            {/* Сводные виджеты дня */}
            <div className="dashboard-grid">
              <button
                type="button"
                className="dash-tile dash-tile-accent"
                onClick={() => setActiveTab('nutrition')}
              >
                <div className="dash-tile-top">
                  <Flame size={18} />
                  <span>Питание сегодня</span>
                </div>
                <strong className="dash-tile-val">
                  {todayNutrition.calories} / {profile.calorieGoal} ккал
                </strong>
                <small>Белки: {todayNutrition.protein} г</small>
              </button>

              <button
                type="button"
                className="dash-tile"
                onClick={() => setActiveTab('finance')}
              >
                <div className="dash-tile-top">
                  <Wallet size={18} className="text-accent" />
                  <span>Расходы за день</span>
                </div>
                <strong className="dash-tile-val">
                  {todayExpenses.toLocaleString('ru-RU')} {profile.primaryCurrency}
                </strong>
                <small>Накопления: {totalSavingsPrimary.toLocaleString('ru-RU')} {profile.primaryCurrency}</small>
              </button>
            </div>

            {/* Копилки на главном экране */}
            {savingsGoals.length > 0 && (
              <div className="surface-card">
                <div className="card-header-row">
                  <div className="modal-title-row">
                    <PiggyBank size={18} className="text-accent" />
                    <h3 className="card-title">Мои накопления</h3>
                  </div>
                  <button type="button" className="ghost-btn-sm" onClick={() => setActiveTab('finance')}>
                    Все копилки
                  </button>
                </div>
                <div className="entry-list">
                  {savingsGoals.slice(0, 3).map((g) => {
                    const pct = Math.min(100, Math.round((g.currentAmount / Math.max(1, g.targetAmount)) * 100));
                    return (
                      <div key={g.id} className="cat-bar-item">
                        <div className="cat-bar-head">
                          <span>{g.title}</span>
                          <strong>
                            {g.currentAmount.toLocaleString('ru-RU')} / {g.targetAmount.toLocaleString('ru-RU')} {g.currency} ({pct}%)
                          </strong>
                        </div>
                        <div className="progress-track-sm">
                          <div
                            className="progress-fill-dynamic"
                            style={{ width: `${pct}%`, backgroundColor: g.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Ближайшие задачи */}
            <div className="surface-card">
              <div className="card-header-row">
                <h3 className="card-title">Ближайшие задачи</h3>
                <button type="button" className="ghost-btn-sm" onClick={() => setActiveTab('plans')}>
                  Все планы
                </button>
              </div>

              {upcomingTasks.length === 0 ? (
                <p className="empty-hint">Активных задач нет. Отличное время запланировать цели!</p>
              ) : (
                <div className="entry-list">
                  {upcomingTasks.map((task) => (
                    <div key={task.id} className="task-row">
                      <button
                        type="button"
                        className="check-btn"
                        onClick={async () => {
                          const updated: TaskItem = {
                            ...task,
                            completed: true,
                            completedAt: new Date().toISOString(),
                          };
                          await putToStore('tasks', updated);
                          setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
                        }}
                      >
                        <Circle size={20} />
                      </button>
                      <div className="task-body">
                        <span className="task-title">{task.title}</span>
                        {task.dueDate && <span className="entry-meta">Срок: {task.dueDate}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Семейные напоминания и покупки */}
            <div className="surface-card">
              <div className="card-header-row">
                <h3 className="card-title">Семья и покупки</h3>
                <button type="button" className="ghost-btn-sm" onClick={() => setActiveTab('family')}>
                  Открыть
                </button>
              </div>

              <div className="entry-list">
                <div className="entry-row" onClick={() => setActiveTab('family')} style={{ cursor: 'pointer' }}>
                  <div className="modal-title-row">
                    <ShoppingCart size={17} className="text-accent" />
                    <span>Список покупок</span>
                  </div>
                  <strong>
                    {unboughtItemsCount > 0 ? `${unboughtItemsCount} позиций` : 'Всё куплено'}
                  </strong>
                </div>

                {upcomingBirthdays.map((b) => (
                  <div key={b.id} className="entry-row">
                    <div className="modal-title-row">
                      <Cake size={17} className="text-accent" />
                      <span>День рождения: {b.name}</span>
                    </div>
                    <span className="badge-neutral">
                      {b.daysLeft === 0 ? 'Сегодня!' : `через ${b.daysLeft} дн.`}
                    </span>
                  </div>
                ))}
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
            customProducts={customProducts}
            onAddEntry={async (entry) => {
              await putToStore('foodEntries', entry);
              setFoodEntries((prev) => [...prev, entry]);
            }}
            onDeleteEntry={async (id) => {
              await deleteFromStore('foodEntries', id);
              setFoodEntries((prev) => prev.filter((e) => e.id !== id));
            }}
            onSaveCustomProduct={async (product) => {
              await putToStore('products', product);
              setCustomProducts((prev) => [product, ...prev]);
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
            profile={profile}
            categories={categories}
            rates={rates}
            transactions={transactions}
            savingsGoals={savingsGoals}
            onAddTransaction={async (tx) => {
              await putToStore('transactions', tx);
              setTransactions((prev) => [tx, ...prev]);
            }}
            onDeleteTransaction={async (id) => {
              await deleteFromStore('transactions', id);
              setTransactions((prev) => prev.filter((t) => t.id !== id));
            }}
            onAddCategory={async (cat) => {
              await putToStore('categories', cat);
              setCategories((prev) => [...prev, cat]);
            }}
            onUpdateRate={async (rate) => {
              await putToStore('rates', rate);
              setRates((prev) => {
                const others = prev.filter((r) => r.code !== rate.code);
                return [...others, rate];
              });
            }}
            onSaveSavingsGoal={async (goal) => {
              await putToStore('savingsGoals', goal);
              setSavingsGoals((prev) => {
                const exists = prev.some((g) => g.id === goal.id);
                return exists ? prev.map((g) => (g.id === goal.id ? goal : g)) : [goal, ...prev];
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
            onSaveMember={async (member) => {
              await putToStore('familyMembers', member);
              setFamilyMembers((prev) => [...prev, member]);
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
      </main>

      <nav className="bottom-nav">
        {NAV_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Настройки и резервное копирование */}
      {settingsOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Настройки и резервная копия</h3>
              <button type="button" className="icon-btn" onClick={() => setSettingsOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfileSettings} className="portion-editor">
              <label className="field-label">Ваше имя</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="text-input"
              />

              <label className="field-label">Основная валюта</label>
              <select
                value={primaryCurrency}
                onChange={(e) => setPrimaryCurrency(e.target.value)}
                className="text-input"
              >
                {['RUB', 'USD', 'EUR', 'KZT', 'BYN', 'AED', 'TRY'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button type="submit" className="primary-btn-full">
                Сохранить профиль
              </button>
            </form>

            <div className="backup-section">
              <label className="field-label">Локальная база данных (без облака)</label>
              <p className="card-subtitle">
                Все записи и фото хранятся прямо в вашем телефоне. Сохраняйте копию в «Файлы» iPhone, чтобы не потерять данные.
              </p>

              <div className="finance-action-row">
                <button type="button" className="outline-chip-btn" onClick={handleExportBackup}>
                  <Download size={16} />
                  <span>Скачать копию</span>
                </button>
                <button
                  type="button"
                  className="outline-chip-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={16} />
                  <span>Восстановить</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportBackup}
                style={{ display: 'none' }}
              />

              {backupStatus && (
                <div className="verified-notice">
                  <CheckCircle2 size={16} />
                  <span>{backupStatus}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
