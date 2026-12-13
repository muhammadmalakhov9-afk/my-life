import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Home,
  Utensils,
  Wallet,
  CalendarCheck,
  Users,
  Settings,
  Download,
  Upload,
  Flame,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Cake,
  ShoppingCart,
  ChevronRight,
  X,
  Sparkles,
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

function formatMoneyShort(amount: number, currency: string): string {
  const symMap: Record<string, string> = {
    RUB: '₽',
    USD: '$',
    EUR: '€',
    KZT: '₸',
    BYN: 'Br',
    AED: 'AED',
  };
  const sym = symMap[currency] || currency;
  const formatted = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ${sym}`;
}

function getDaysUntilBirthday(birthDateISO: string, todayISO: string): number {
  const [, bm, bd] = birthDateISO.split('-').map(Number);
  const [ty, tm, td] = todayISO.split('-').map(Number);
  const todayDate = new Date(ty, tm - 1, td);
  let nextBday = new Date(ty, bm - 1, bd);
  if (nextBday.getTime() < todayDate.getTime()) {
    nextBday = new Date(ty + 1, bm - 1, bd);
  }
  return Math.round((nextBday.getTime() - todayDate.getTime()) / 86400000);
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [isReady, setIsReady] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());

  // Состояние всех разделов из IndexedDB
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [customProducts, setCustomProducts] = useState<FoodProduct[]>([]);
  const [foodEntries, setFoodEntries] = useState<FoodEntry[]>([]);
  const [categories, setCategories] = useState<FinanceCategory[]>([]);
  const [rates, setRates] = useState<CurrencyRate[]>([]);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [familyEvents, setFamilyEvents] = useState<FamilyEvent[]>([]);
  const [familyMemories, setFamilyMemories] = useState<FamilyMemory[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);

  // Модалка настроек и резервного копирования
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileNameInput, setProfileNameInput] = useState('');
  const [primaryCurrInput, setPrimaryCurrInput] = useState('RUB');
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAllData = async () => {
    await initDatabaseWithDefaults();
    const [
      profiles,
      prods,
      fEntries,
      cats,
      currRates,
      txs,
      taskItems,
      noteItems,
      members,
      events,
      memories,
      shopItems,
    ] = await Promise.all([
      getAllFromStore<UserProfile>('meta'),
      getAllFromStore<FoodProduct>('products'),
      getAllFromStore<FoodEntry>('foodEntries'),
      getAllFromStore<FinanceCategory>('categories'),
      getAllFromStore<CurrencyRate>('rates'),
      getAllFromStore<FinanceTransaction>('transactions'),
      getAllFromStore<TaskItem>('tasks'),
      getAllFromStore<NoteItem>('notes'),
      getAllFromStore<FamilyMember>('familyMembers'),
      getAllFromStore<FamilyEvent>('familyEvents'),
      getAllFromStore<FamilyMemory>('familyMemories'),
      getAllFromStore<ShoppingItem>('shoppingList'),
    ]);

    setProfile(profiles[0] || DEFAULT_PROFILE);
    setCustomProducts(prods);
    setFoodEntries(fEntries);
    setCategories(cats);
    setRates(currRates);
    setTransactions(txs);
    setTasks(taskItems);
    setNotes(noteItems);
    setFamilyMembers(members);
    setFamilyEvents(events);
    setFamilyMemories(memories);
    setShoppingList(shopItems);
    setIsReady(true);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const today = getTodayISO();

  // Сводка для главного экрана Dashboard
  const dashboardData = useMemo(() => {
    const todayFood = foodEntries.filter((e) => e.date === today);
    const eatenCalories = todayFood.reduce((sum, e) => sum + e.calories, 0);
    const caloriePct = Math.min(
      100,
      Math.round((eatenCalories / Math.max(1, profile.calorieGoal)) * 100)
    );

    const primaryCurr = profile.primaryCurrency || 'RUB';
    const todayExpenses = transactions
      .filter((t) => t.date === today && t.type === 'expense')
      .reduce((sum, t) => {
        const rate = t.currency === primaryCurr ? 1 : t.rateToPrimary || 1;
        return sum + t.amount * rate;
      }, 0);

    const totalCapital = transactions.reduce((sum, t) => {
      const sign = t.type === 'income' ? 1 : -1;
      const rate = t.currency === primaryCurr ? 1 : t.rateToPrimary || 1;
      return sum + sign * t.amount * rate;
    }, 0);

    const openTasks = tasks
      .filter((t) => !t.completed)
      .sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'));

    const completedTodayCount = tasks.filter(
      (t) => t.completed && t.completedAt && t.completedAt.startsWith(today)
    ).length;

    const upcomingFamily: Array<{ id: string; title: string; subtitle: string; isBday?: boolean }> = [];

    for (const m of familyMembers) {
      if (!m.birthDate) continue;
      const days = getDaysUntilBirthday(m.birthDate, today);
      if (days <= 30) {
        upcomingFamily.push({
          id: `b_${m.id}`,
          title: `День рождения: ${m.name}`,
          subtitle: days === 0 ? 'Сегодня!' : `Через ${days} дн.`,
          isBday: true,
        });
      }
    }

    for (const ev of familyEvents) {
      if (ev.date >= today) {
        upcomingFamily.push({
          id: ev.id,
          title: ev.title,
          subtitle: ev.date === today ? `Сегодня${ev.time ? ` в ${ev.time}` : ''}` : ev.date,
        });
      }
    }

    const unboughtCount = shoppingList.filter((i) => !i.bought).length;

    return {
      eatenCalories,
      caloriePct,
      todayExpenses: Math.round(todayExpenses),
      totalCapital: Math.round(totalCapital),
      openTasks,
      completedTodayCount,
      upcomingFamily: upcomingFamily.slice(0, 3),
      unboughtCount,
    };
  }, [foodEntries, profile, transactions, tasks, familyMembers, familyEvents, shoppingList, today]);

  // Обработчики сохранения
  const handleAddFoodEntry = async (entry: FoodEntry) => {
    await putToStore('foodEntries', entry);
    setFoodEntries((prev) => [...prev, entry]);
  };

  const handleDeleteFoodEntry = async (id: string) => {
    await deleteFromStore('foodEntries', id);
    setFoodEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSaveCustomProduct = async (product: FoodProduct) => {
    await putToStore('products', product);
    setCustomProducts((prev) => [product, ...prev.filter((p) => p.id !== product.id)]);
  };

  const handleUpdateGoals = async (goals: {
    calorieGoal: number;
    proteinGoal: number;
    fatGoal: number;
    carbsGoal: number;
  }) => {
    const updated: UserProfile = { ...profile, ...goals };
    await putToStore('meta', updated);
    setProfile(updated);
  };

  const handleAddTransaction = async (tx: FinanceTransaction) => {
    await putToStore('transactions', tx);
    setTransactions((prev) => [...prev, tx]);
  };

  const handleDeleteTransaction = async (id: string) => {
    await deleteFromStore('transactions', id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddCategory = async (cat: FinanceCategory) => {
    await putToStore('categories', cat);
    setCategories((prev) => [...prev, cat]);
  };

  const handleSaveRate = async (rate: CurrencyRate) => {
    await putToStore('rates', rate);
    setRates((prev) => [...prev.filter((r) => r.code !== rate.code), rate]);
  };

  const handleSaveTask = async (task: TaskItem) => {
    await putToStore('tasks', task);
    setTasks((prev) => [...prev.filter((t) => t.id !== task.id), task]);
  };

  const handleDeleteTask = async (id: string) => {
    await deleteFromStore('tasks', id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSaveNote = async (note: NoteItem) => {
    await putToStore('notes', note);
    setNotes((prev) => [...prev.filter((n) => n.id !== note.id), note]);
  };

  const handleDeleteNote = async (id: string) => {
    await deleteFromStore('notes', id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleSaveMember = async (member: FamilyMember) => {
    await putToStore('familyMembers', member);
    setFamilyMembers((prev) => [...prev.filter((m) => m.id !== member.id), member]);
  };

  const handleDeleteMember = async (id: string) => {
    await deleteFromStore('familyMembers', id);
    setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSaveEvent = async (event: FamilyEvent) => {
    await putToStore('familyEvents', event);
    setFamilyEvents((prev) => [...prev.filter((e) => e.id !== event.id), event]);
  };

  const handleDeleteEvent = async (id: string) => {
    await deleteFromStore('familyEvents', id);
    setFamilyEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSaveMemory = async (memory: FamilyMemory) => {
    await putToStore('familyMemories', memory);
    setFamilyMemories((prev) => [...prev.filter((m) => m.id !== memory.id), memory]);
  };

  const handleDeleteMemory = async (id: string) => {
    await deleteFromStore('familyMemories', id);
    setFamilyMemories((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSaveShoppingItem = async (item: ShoppingItem) => {
    await putToStore('shoppingList', item);
    setShoppingList((prev) => [...prev.filter((s) => s.id !== item.id), item]);
  };

  const handleDeleteShoppingItem = async (id: string) => {
    await deleteFromStore('shoppingList', id);
    setShoppingList((prev) => prev.filter((s) => s.id !== id));
  };

  // Резервное копирование в файл для iPhone
  const handleExportBackup = async () => {
    try {
      const payload = await exportFullBackup();
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-life-backup-${getTodayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupStatus('Резервная копия сохранена в загрузки / «Файлы».');
    } catch {
      setBackupStatus('Не удалось создать резервную копию.');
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
      setBackupStatus('Ошибка: выберите корректный файл резервной копии MY LIFE (.json).');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProfileSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...profile,
      name: profileNameInput.trim() || 'Мой профиль',
      primaryCurrency: primaryCurrInput || 'RUB',
    };
    await putToStore('meta', updated);
    setProfile(updated);
    setSettingsOpen(false);
  };

  const readableToday = useMemo(() => {
    return new Date().toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }, []);

  if (!isReady) {
    return (
      <div className="splash-screen">
        <div className="splash-logo">MY LIFE</div>
        <p>Загрузка пространства...</p>
      </div>
    );
  }

  const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Главная', icon: <Home size={20} /> },
    { id: 'nutrition', label: 'Питание', icon: <Utensils size={20} /> },
    { id: 'finance', label: 'Финансы', icon: <Wallet size={20} /> },
    { id: 'plans', label: 'Планы', icon: <CalendarCheck size={20} /> },
    { id: 'family', label: 'Семья', icon: <Users size={20} /> },
  ];

  return (
    <div className="app-shell">
      {/* Верхняя шапка */}
      <header className="top-bar">
        <div>
          <div className="brand-row">
            <span className="brand-dot" />
            <span className="brand-name">MY LIFE</span>
          </div>
          <p className="top-date">{readableToday}</p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setProfileNameInput(profile.name);
            setPrimaryCurrInput(profile.primaryCurrency);
            setBackupStatus(null);
            setSettingsOpen(true);
          }}
          aria-label="Настройки и резервная копия"
        >
          <Settings size={20} />
        </button>
      </header>

      {/* Основной контент */}
      <main className="main-content">
        {activeTab === 'home' && (
          <div className="section-stack">
            <div className="greeting-block">
              <h1>Привет, {profile.name}</h1>
              <p>Единая сводка твоего дня</p>
            </div>

            {/* Виджеты Питания и Финансов в 2 колонки */}
            <div className="bento-2-grid">
              <button
                type="button"
                className="bento-card"
                onClick={() => setActiveTab('nutrition')}
              >
                <div className="bento-top">
                  <span className="bento-icon-wrap green">
                    <Flame size={17} />
                  </span>
                  <ChevronRight size={16} className="text-muted" />
                </div>
                <div className="bento-label">Питание сегодня</div>
                <div className="bento-value">
                  {dashboardData.eatenCalories}{' '}
                  <small>/ {profile.calorieGoal} ккал</small>
                </div>
                <div className="progress-track-sm" style={{ marginTop: 8 }}>
                  <div
                    className="progress-fill-accent"
                    style={{ width: `${dashboardData.caloriePct}%` }}
                  />
                </div>
              </button>

              <button
                type="button"
                className="bento-card"
                onClick={() => setActiveTab('finance')}
              >
                <div className="bento-top">
                  <span className="bento-icon-wrap blue">
                    <ArrowUpRight size={17} />
                  </span>
                  <ChevronRight size={16} className="text-muted" />
                </div>
                <div className="bento-label">Расходы за день</div>
                <div className="bento-value">
                  {formatMoneyShort(dashboardData.todayExpenses, profile.primaryCurrency)}
                </div>
                <div className="bento-sub">
                  Баланс: {formatMoneyShort(dashboardData.totalCapital, profile.primaryCurrency)}
                </div>
              </button>
            </div>

            {/* Ближайшие задачи */}
            <div className="surface-card">
              <div className="card-row-header">
                <div>
                  <h3 className="card-title">Ближайшие задачи</h3>
                  <p className="card-sub">
                    Активных: {dashboardData.openTasks.length} · Выполнено сегодня:{' '}
                    {dashboardData.completedTodayCount}
                  </p>
                </div>
                <button
                  type="button"
                  className="ghost-btn-sm"
                  onClick={() => setActiveTab('plans')}
                >
                  Все планы
                </button>
              </div>

              {dashboardData.openTasks.length === 0 ? (
                <p className="empty-hint">На сегодня открытых задач нет.</p>
              ) : (
                <div className="entry-list">
                  {dashboardData.openTasks.slice(0, 4).map((task) => (
                    <div key={task.id} className="entry-row">
                      <button
                        type="button"
                        className="check-row-btn"
                        onClick={() =>
                          handleSaveTask({
                            ...task,
                            completed: true,
                            completedAt: new Date().toISOString(),
                          })
                        }
                      >
                        <Circle size={19} className="text-accent" />
                        <div className="entry-info">
                          <div className="entry-title">{task.title}</div>
                          {task.dueDate && (
                            <div className="entry-meta">
                              {task.dueDate === today ? 'Сегодня' : task.dueDate}
                              {task.dueTime ? ` в ${task.dueTime}` : ''}
                            </div>
                          )}
                        </div>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Семья и список покупок */}
            <div className="surface-card">
              <div className="card-row-header">
                <div>
                  <h3 className="card-title">Семья и покупки</h3>
                  <p className="card-sub">События, даты и общий список</p>
                </div>
                <button
                  type="button"
                  className="ghost-btn-sm"
                  onClick={() => setActiveTab('family')}
                >
                  Открыть
                </button>
              </div>

              <div className="entry-list">
                <button
                  type="button"
                  className="dashboard-link-row"
                  onClick={() => setActiveTab('family')}
                >
                  <div className="tx-left">
                    <ShoppingCart size={18} className="text-accent" />
                    <span>Список покупок</span>
                  </div>
                  <span className="badge-neutral">
                    {dashboardData.unboughtCount === 0
                      ? 'Всё куплено'
                      : `Нужно купить: ${dashboardData.unboughtCount}`}
                  </span>
                </button>

                {dashboardData.upcomingFamily.map((item) => (
                  <div key={item.id} className="entry-row">
                    <div className="tx-left">
                      {item.isBday ? (
                        <Cake size={18} className="text-accent" />
                      ) : (
                        <Sparkles size={18} className="text-accent" />
                      )}
                      <div className="entry-info">
                        <div className="entry-title">{item.title}</div>
                        <div className="entry-meta">{item.subtitle}</div>
                      </div>
                    </div>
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
            onAddEntry={handleAddFoodEntry}
            onDeleteEntry={handleDeleteFoodEntry}
            onSaveCustomProduct={handleSaveCustomProduct}
            onUpdateGoals={handleUpdateGoals}
          />
        )}

        {activeTab === 'finance' && (
          <FinanceView
            profile={profile}
            categories={categories}
            rates={rates}
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onAddCategory={handleAddCategory}
            onSaveRate={handleSaveRate}
          />
        )}

        {activeTab === 'plans' && (
          <PlansView
            tasks={tasks}
            notes={notes}
            onSaveTask={handleSaveTask}
            onDeleteTask={handleDeleteTask}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
          />
        )}

        {activeTab === 'family' && (
          <FamilyView
            members={familyMembers}
            events={familyEvents}
            memories={familyMemories}
            shoppingList={shoppingList}
            onSaveMember={handleSaveMember}
            onDeleteMember={handleDeleteMember}
            onSaveEvent={handleSaveEvent}
            onDeleteEvent={handleDeleteEvent}
            onSaveMemory={handleSaveMemory}
            onDeleteMemory={handleDeleteMemory}
            onSaveShoppingItem={handleSaveShoppingItem}
            onDeleteShoppingItem={handleDeleteShoppingItem}
          />
        )}
      </main>

      {/* Нижняя навигация для одной руки */}
      <nav className="bottom-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Модалка настроек профиля и резервного копирования */}
      {settingsOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Настройки и данные</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSettingsOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfileSettings} className="portion-editor">
              <div>
                <label className="field-label">Ваше имя</label>
                <input
                  type="text"
                  value={profileNameInput}
                  onChange={(e) => setProfileNameInput(e.target.value)}
                  className="text-input"
                />
              </div>

              <div>
                <label className="field-label">Основная валюта сводки</label>
                <select
                  value={primaryCurrInput}
                  onChange={(e) => setPrimaryCurrInput(e.target.value)}
                  className="text-input"
                >
                  <option value="RUB">RUB (₽)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="KZT">KZT (₸)</option>
                  <option value="BYN">BYN (Br)</option>
                  <option value="AED">AED</option>
                </select>
              </div>

              <button type="submit" className="primary-btn-full">
                Сохранить профиль
              </button>
            </form>

            <div className="backup-section">
              <div className="block-label">Резервная копия на iPhone</div>
              <p className="card-sub" style={{ marginBottom: 10 }}>
                Все данные и фото хранятся локально в телефоне. Сохраняйте копию в «Файлы» или iCloud.
              </p>

              <div className="grid-2-inputs">
                <button
                  type="button"
                  className="outline-chip-btn"
                  style={{ justifyContent: 'center', padding: '11px' }}
                  onClick={handleExportBackup}
                >
                  <Download size={16} />
                  <span>Скачать копию</span>
                </button>

                <button
                  type="button"
                  className="outline-chip-btn"
                  style={{ justifyContent: 'center', padding: '11px' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={16} />
                  <span>Восстановить</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportBackup}
                style={{ display: 'none' }}
              />

              {backupStatus && (
                <p className="info-banner" style={{ marginTop: 10 }}>
                  <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {backupStatus}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
