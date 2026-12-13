import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Wallet,
  X,
  RefreshCw,
  Tag,
  PiggyBank,
  ArrowUpCircle,
  ArrowDownCircle,
} from 'lucide-react';
import {
  CurrencyRate,
  FinanceCategory,
  FinanceTransaction,
  SavingsGoal,
  TransactionType,
  UserProfile,
} from './types';
import { getTodayISO } from './db';

interface FinanceViewProps {
  profile: UserProfile;
  categories: FinanceCategory[];
  rates: CurrencyRate[];
  transactions: FinanceTransaction[];
  savingsGoals: SavingsGoal[];
  onAddTransaction: (tx: FinanceTransaction) => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
  onAddCategory: (cat: FinanceCategory) => Promise<void>;
  onUpdateRate: (rate: CurrencyRate) => Promise<void>;
  onSaveSavingsGoal: (goal: SavingsGoal) => Promise<void>;
  onDeleteSavingsGoal: (id: string) => Promise<void>;
}

type PeriodFilter = '7d' | '30d' | 'all';

const PRESET_CURRENCIES = ['RUB', 'USD', 'EUR', 'KZT', 'BYN', 'AED', 'TRY'];
const COLOR_PALETTE = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#ef4444'];

function daysAgoISO(days: number): string {
  const now = new Date();
  now.setDate(now.getDate() - days);
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  profile,
  categories,
  rates,
  transactions,
  savingsGoals,
  onAddTransaction,
  onDeleteTransaction,
  onAddCategory,
  onUpdateRate,
  onSaveSavingsGoal,
  onDeleteSavingsGoal,
}) => {
  const [period, setPeriod] = useState<PeriodFilter>('30d');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  const [txModalType, setTxModalType] = useState<TransactionType | null>(null);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(profile.primaryCurrency);
  const [categoryId, setCategoryId] = useState('');
  const [txDate, setTxDate] = useState(getTodayISO());
  const [comment, setComment] = useState('');

  const [ratesModalOpen, setRatesModalOpen] = useState(false);
  const [newRateCode, setNewRateCode] = useState('USD');
  const [newRateValue, setNewRateValue] = useState('');

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');
  const [newCatColor, setNewCatColor] = useState(COLOR_PALETTE[0]);

  const [newGoalOpen, setNewGoalOpen] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalInitial, setGoalInitial] = useState('');
  const [goalCurrency, setGoalCurrency] = useState(profile.primaryCurrency);
  const [goalColor, setGoalColor] = useState(COLOR_PALETTE[0]);

  const [adjustGoal, setAdjustGoal] = useState<{ goal: SavingsGoal; mode: 'add' | 'withdraw' } | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');

  const rateMap = useMemo(() => {
    const map = new Map<string, CurrencyRate>();
    rates.forEach((r) => map.set(r.code.toUpperCase(), r));
    if (!map.has(profile.primaryCurrency)) {
      map.set(profile.primaryCurrency, {
        code: profile.primaryCurrency,
        rateToPrimary: 1,
        updatedAt: getTodayISO(),
      });
    }
    return map;
  }, [rates, profile.primaryCurrency]);

  const balancesByCurrency = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of transactions) {
      const cur = tx.currency.toUpperCase();
      const delta = tx.type === 'income' ? tx.amount : -tx.amount;
      map.set(cur, (map.get(cur) || 0) + delta);
    }
    return Array.from(map.entries()).map(([code, balance]) => ({
      code,
      balance: Math.round(balance * 100) / 100,
    }));
  }, [transactions]);

  const totalBalanceInPrimary = useMemo(() => {
    let total = 0;
    for (const { code, balance } of balancesByCurrency) {
      const rateObj = rateMap.get(code);
      const rate = code === profile.primaryCurrency ? 1 : rateObj?.rateToPrimary || 1;
      total += balance * rate;
    }
    return Math.round(total);
  }, [balancesByCurrency, rateMap, profile.primaryCurrency]);

  const totalSavingsInPrimary = useMemo(() => {
    let total = 0;
    for (const goal of savingsGoals) {
      const code = goal.currency.toUpperCase();
      const rateObj = rateMap.get(code);
      const rate = code === profile.primaryCurrency ? 1 : rateObj?.rateToPrimary || 1;
      total += goal.currentAmount * rate;
    }
    return Math.round(total);
  }, [savingsGoals, rateMap, profile.primaryCurrency]);

  const filteredTransactions = useMemo(() => {
    const minDate = period === '7d' ? daysAgoISO(7) : period === '30d' ? daysAgoISO(30) : '0000-01-01';
    return transactions
      .filter((tx) => tx.date >= minDate)
      .filter((tx) => selectedCategoryId === 'all' || tx.categoryId === selectedCategoryId)
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, period, selectedCategoryId]);

  const periodSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      const inPrimary = tx.amount * (tx.currency === profile.primaryCurrency ? 1 : tx.rateToPrimary);
      if (tx.type === 'income') income += inPrimary;
      else expense += inPrimary;
    }
    return {
      income: Math.round(income),
      expense: Math.round(expense),
      net: Math.round(income - expense),
    };
  }, [filteredTransactions, profile.primaryCurrency]);

  const expenseBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    let totalExp = 0;
    for (const tx of filteredTransactions) {
      if (tx.type !== 'expense') continue;
      const val = tx.amount * (tx.currency === profile.primaryCurrency ? 1 : tx.rateToPrimary);
      map.set(tx.categoryId, (map.get(tx.categoryId) || 0) + val);
      totalExp += val;
    }
    return Array.from(map.entries())
      .map(([catId, sum]) => {
        const cat = categories.find((c) => c.id === catId);
        return {
          categoryId: catId,
          name: cat?.name || 'Категория',
          color: cat?.color || '#64748b',
          amount: Math.round(sum),
          percent: totalExp > 0 ? Math.round((sum / totalExp) * 100) : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions, categories, profile.primaryCurrency]);

  const openTxModal = (type: TransactionType) => {
    setTxModalType(type);
    setAmount('');
    setCurrency(profile.primaryCurrency);
    const defaultCat = categories.find((c) => c.type === type);
    setCategoryId(defaultCat?.id || '');
    setTxDate(getTodayISO());
    setComment('');
  };

  const handleSaveTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txModalType) return;
    const numAmount = Math.max(0, Number(amount) || 0);
    if (numAmount <= 0) return;

    const upperCur = currency.toUpperCase();
    const rateInfo = rateMap.get(upperCur);
    const rateToPrimary = upperCur === profile.primaryCurrency ? 1 : rateInfo?.rateToPrimary || 1;
    const rateDate = upperCur === profile.primaryCurrency ? txDate : rateInfo?.updatedAt || getTodayISO();

    await onAddTransaction({
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: txModalType,
      amount: numAmount,
      currency: upperCur,
      rateToPrimary,
      rateDate,
      categoryId,
      date: txDate,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    });
    setTxModalType(null);
  };

  const handleSaveRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(newRateValue);
    if (!newRateCode.trim() || val <= 0) return;
    await onUpdateRate({
      code: newRateCode.trim().toUpperCase(),
      rateToPrimary: val,
      updatedAt: getTodayISO(),
    });
    setNewRateValue('');
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await onAddCategory({
      id: `cat_custom_${Date.now()}`,
      name: newCatName.trim(),
      type: newCatType,
      icon: 'Tag',
      color: newCatColor,
      isCustom: true,
    });
    setNewCatName('');
    setCatModalOpen(false);
  };

  const handleCreateSavingsGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = Math.max(1, Number(goalTarget) || 0);
    const initial = Math.max(0, Number(goalInitial) || 0);
    if (!goalTitle.trim() || target <= 0) return;

    await onSaveSavingsGoal({
      id: `sav_${Date.now()}`,
      title: goalTitle.trim(),
      targetAmount: target,
      currentAmount: initial,
      currency: goalCurrency.toUpperCase(),
      color: goalColor,
      createdAt: new Date().toISOString(),
    });
    setGoalTitle('');
    setGoalTarget('');
    setGoalInitial('');
    setNewGoalOpen(false);
  };

  const handleAdjustSavings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustGoal) return;
    const delta = Math.max(0, Number(adjustAmount) || 0);
    if (delta <= 0) return;

    const nextAmount =
      adjustGoal.mode === 'add'
        ? adjustGoal.goal.currentAmount + delta
        : Math.max(0, adjustGoal.goal.currentAmount - delta);

    await onSaveSavingsGoal({
      ...adjustGoal.goal,
      currentAmount: Math.round(nextAmount * 100) / 100,
    });
    setAdjustGoal(null);
    setAdjustAmount('');
  };

  return (
    <div className="section-stack">
      <div className="hero-card">
        <div className="hero-card-top">
          <div>
            <span className="eyebrow">Рабочий баланс ({profile.primaryCurrency})</span>
            <h2 className="hero-number">
              {totalBalanceInPrimary.toLocaleString('ru-RU')} {profile.primaryCurrency}
            </h2>
          </div>
          <button type="button" className="pill-btn" onClick={() => setRatesModalOpen(true)}>
            <RefreshCw size={13} />
            <span>Курсы</span>
          </button>
        </div>

        {balancesByCurrency.length > 0 && (
          <div className="currency-pills-row">
            {balancesByCurrency.map((item) => {
              const rateObj = rateMap.get(item.code);
              return (
                <div key={item.code} className="currency-chip">
                  <strong>
                    {item.balance.toLocaleString('ru-RU')} {item.code}
                  </strong>
                  {item.code !== profile.primaryCurrency && rateObj && (
                    <span>
                      курс {rateObj.rateToPrimary} от {rateObj.updatedAt}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="finance-action-row">
          <button type="button" className="btn-income" onClick={() => openTxModal('income')}>
            <TrendingUp size={17} />
            <span>+ Доход</span>
          </button>
          <button type="button" className="btn-expense" onClick={() => openTxModal('expense')}>
            <TrendingDown size={17} />
            <span>− Расход</span>
          </button>
        </div>
      </div>

      {/* Отдельный блок: Накопления (копилки) */}
      <div className="surface-card">
        <div className="card-header-row">
          <div>
            <div className="modal-title-row">
              <PiggyBank size={18} className="text-accent" />
              <h3 className="card-title">Накопления</h3>
            </div>
            <p className="card-subtitle">
              Отдельный капитал: {totalSavingsInPrimary.toLocaleString('ru-RU')} {profile.primaryCurrency}
            </p>
          </div>
          <button type="button" className="add-circle-btn" onClick={() => setNewGoalOpen(true)}>
            <Plus size={18} />
          </button>
        </div>

        {savingsGoals.length === 0 ? (
          <p className="empty-hint">
            Создайте копилку для подушки безопасности, отпуска или крупной покупки. Средства считаются отдельно от текущего баланса.
          </p>
        ) : (
          <div className="entry-list">
            {savingsGoals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100));
              return (
                <div key={goal.id} className="cat-bar-item">
                  <div className="cat-bar-head">
                    <div className="cat-dot-name">
                      <span className="color-dot" style={{ backgroundColor: goal.color }} />
                      <strong>{goal.title}</strong>
                    </div>
                    <div className="row-actions">
                      <span className="entry-meta">
                        {goal.currentAmount.toLocaleString('ru-RU')} / {goal.targetAmount.toLocaleString('ru-RU')} {goal.currency} ({pct}%)
                      </span>
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => onDeleteSavingsGoal(goal.id)}
                        title="Удалить копилку"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="progress-track-sm">
                    <div
                      className="progress-fill-dynamic"
                      style={{ width: `${pct}%`, backgroundColor: goal.color }}
                    />
                  </div>
                  <div className="row-actions" style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      className="ghost-btn-sm"
                      onClick={() => {
                        setAdjustGoal({ goal, mode: 'add' });
                        setAdjustAmount('');
                      }}
                    >
                      <ArrowUpCircle size={14} />
                      <span>Пополнить</span>
                    </button>
                    <button
                      type="button"
                      className="ghost-btn-sm"
                      onClick={() => {
                        setAdjustGoal({ goal, mode: 'withdraw' });
                        setAdjustAmount('');
                      }}
                    >
                      <ArrowDownCircle size={14} />
                      <span>Снять</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="filter-bar">
        <div className="segmented-control">
          {(
            [
              { id: '7d', label: '7 дней' },
              { id: '30d', label: 'Месяц' },
              { id: 'all', label: 'Всё время' },
            ] as Array<{ id: PeriodFilter; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`seg-btn ${period === item.id ? 'active' : ''}`}
              onClick={() => setPeriod(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button type="button" className="outline-chip-btn" onClick={() => setCatModalOpen(true)}>
          <Tag size={14} />
          <span>+ Категория</span>
        </button>
      </div>

      <div className="stats-3-grid surface-card">
        <div className="stat-mini">
          <span className="stat-val text-income">+{periodSummary.income.toLocaleString('ru-RU')}</span>
          <span className="stat-lbl">Доходы</span>
        </div>
        <div className="stat-mini">
          <span className="stat-val text-expense">−{periodSummary.expense.toLocaleString('ru-RU')}</span>
          <span className="stat-lbl">Расходы</span>
        </div>
        <div className="stat-mini">
          <span className="stat-val">{periodSummary.net.toLocaleString('ru-RU')}</span>
          <span className="stat-lbl">Итог периода</span>
        </div>
      </div>

      {expenseBreakdown.length > 0 && (
        <div className="surface-card">
          <h3 className="card-title">Расходы по категориям</h3>
          <div className="category-bars">
            {expenseBreakdown.map((item) => (
              <div key={item.categoryId} className="cat-bar-item">
                <div className="cat-bar-head">
                  <div className="cat-dot-name">
                    <span className="color-dot" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </div>
                  <strong>
                    {item.amount.toLocaleString('ru-RU')} {profile.primaryCurrency} ({item.percent}%)
                  </strong>
                </div>
                <div className="progress-track-sm">
                  <div
                    className="progress-fill-dynamic"
                    style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="surface-card">
        <div className="card-header-row">
          <h3 className="card-title">История операций</h3>
          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="compact-select"
          >
            <option value="all">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {filteredTransactions.length === 0 ? (
          <p className="empty-hint">Операций за выбранный период пока нет.</p>
        ) : (
          <div className="entry-list">
            {filteredTransactions.map((tx) => {
              const cat = categories.find((c) => c.id === tx.categoryId);
              return (
                <div key={tx.id} className="entry-row">
                  <div className="entry-info">
                    <div className="entry-title">
                      <span
                        className="color-dot"
                        style={{ backgroundColor: cat?.color || '#64748b' }}
                      />
                      <span>{cat?.name || 'Операция'}</span>
                    </div>
                    <div className="entry-meta">
                      {tx.date}
                      {tx.comment ? ` · ${tx.comment}` : ''}
                      {tx.currency !== profile.primaryCurrency
                        ? ` · курс ${tx.rateToPrimary} (${tx.rateDate})`
                        : ''}
                    </div>
                  </div>
                  <div className="entry-right">
                    <span className={tx.type === 'income' ? 'amount-income' : 'amount-expense'}>
                      {tx.type === 'income' ? '+' : '−'}
                      {tx.amount.toLocaleString('ru-RU')} {tx.currency}
                    </span>
                    <button
                      type="button"
                      className="delete-icon-btn"
                      onClick={() => onDeleteTransaction(tx.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {txModalType && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <div className="modal-title-row">
                <Wallet size={19} className="text-accent" />
                <h3>{txModalType === 'income' ? 'Новый доход' : 'Новый расход'}</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setTxModalType(null)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="portion-editor">
              <div className="grid-2-inputs">
                <div>
                  <label className="field-label">Сумма *</label>
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Валюта</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="text-input"
                  >
                    {Array.from(new Set([profile.primaryCurrency, ...PRESET_CURRENCIES])).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="field-label">Категория</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="text-input"
              >
                {categories
                  .filter((c) => c.type === txModalType)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>

              <label className="field-label">Дата</label>
              <input
                type="date"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="text-input"
              />

              <label className="field-label">Комментарий</label>
              <input
                type="text"
                placeholder="Например: Пятёрочка, такси до дома..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="text-input"
              />

              <button type="submit" className="primary-btn-full">
                Сохранить операцию
              </button>
            </form>
          </div>
        </div>
      )}

      {newGoalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Новая копилка</h3>
              <button type="button" className="icon-btn" onClick={() => setNewGoalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateSavingsGoal} className="portion-editor">
              <input
                type="text"
                required
                placeholder="Название цели (например: Подушка, Отпуск)"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                className="text-input"
              />
              <div className="grid-2-inputs">
                <div>
                  <label className="field-label">Целевая сумма *</label>
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    required
                    placeholder="100000"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Валюта</label>
                  <select
                    value={goalCurrency}
                    onChange={(e) => setGoalCurrency(e.target.value)}
                    className="text-input"
                  >
                    {Array.from(new Set([profile.primaryCurrency, ...PRESET_CURRENCIES])).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label">Уже отложено (необязательно)</label>
                <input
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0"
                  value={goalInitial}
                  onChange={(e) => setGoalInitial(e.target.value)}
                  className="text-input"
                />
              </div>
              <div className="colors-row">
                {COLOR_PALETTE.map((col) => (
                  <button
                    key={col}
                    type="button"
                    className={`color-swatch ${goalColor === col ? 'active' : ''}`}
                    style={{ backgroundColor: col }}
                    onClick={() => setGoalColor(col)}
                  />
                ))}
              </div>
              <button type="submit" className="primary-btn-full">
                Создать копилку
              </button>
            </form>
          </div>
        </div>
      )}

      {adjustGoal && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>
                {adjustGoal.mode === 'add' ? 'Пополнить копилку' : 'Снять из копилки'}: {adjustGoal.goal.title}
              </h3>
              <button type="button" className="icon-btn" onClick={() => setAdjustGoal(null)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdjustSavings} className="portion-editor">
              <p className="card-subtitle">
                Сейчас в копилке: {adjustGoal.goal.currentAmount.toLocaleString('ru-RU')} {adjustGoal.goal.currency}
              </p>
              <input
                type="number"
                step="0.01"
                inputMode="decimal"
                required
                placeholder={`Сумма (${adjustGoal.goal.currency})`}
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                className="text-input"
              />
              <button type="submit" className="primary-btn-full">
                {adjustGoal.mode === 'add' ? 'Добавить в накопления' : 'Снять средства'}
              </button>
            </form>
          </div>
        </div>
      )}

      {ratesModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Курсы валют к {profile.primaryCurrency}</h3>
              <button type="button" className="icon-btn" onClick={() => setRatesModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="rates-list">
              {rates.map((r) => (
                <div key={r.code} className="rate-row">
                  <span>
                    1 {r.code} = <strong>{r.rateToPrimary} {profile.primaryCurrency}</strong>
                  </span>
                  <small>от {r.updatedAt}</small>
                </div>
              ))}
            </div>

            <form onSubmit={handleSaveRate} className="portion-editor">
              <label className="field-label">Обновить или добавить курс</label>
              <div className="input-row">
                <input
                  type="text"
                  maxLength={5}
                  placeholder="USD"
                  value={newRateCode}
                  onChange={(e) => setNewRateCode(e.target.value.toUpperCase())}
                  className="text-input"
                  style={{ width: '90px' }}
                />
                <input
                  type="number"
                  step="0.0001"
                  placeholder={`Цена в ${profile.primaryCurrency}`}
                  value={newRateValue}
                  onChange={(e) => setNewRateValue(e.target.value)}
                  className="text-input"
                />
                <button type="submit" className="primary-btn">
                  ОК
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {catModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Новая категория</h3>
              <button type="button" className="icon-btn" onClick={() => setCatModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="portion-editor">
              <div className="segmented-control">
                <button
                  type="button"
                  className={`seg-btn ${newCatType === 'expense' ? 'active' : ''}`}
                  onClick={() => setNewCatType('expense')}
                >
                  Расход
                </button>
                <button
                  type="button"
                  className={`seg-btn ${newCatType === 'income' ? 'active' : ''}`}
                  onClick={() => setNewCatType('income')}
                >
                  Доход
                </button>
              </div>

              <input
                type="text"
                required
                placeholder="Название категории"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="text-input"
              />

              <div className="colors-row">
                {COLOR_PALETTE.map((col) => (
                  <button
                    key={col}
                    type="button"
                    className={`color-swatch ${newCatColor === col ? 'active' : ''}`}
                    style={{ backgroundColor: col }}
                    onClick={() => setNewCatColor(col)}
                  />
                ))}
              </div>

              <button type="submit" className="primary-btn-full">
                Создать категорию
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
