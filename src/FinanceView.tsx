import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  RefreshCw,
  X,
  Tag,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import {
  CurrencyRate,
  FinanceCategory,
  FinanceTransaction,
  SavingsGoal,
  TransactionType,
} from './types';

export interface FinanceViewProps {
  primaryCurrency: string;
  categories: FinanceCategory[];
  rates: CurrencyRate[];
  transactions: FinanceTransaction[];
  savingsGoals: SavingsGoal[];
  onAddTransaction: (tx: FinanceTransaction) => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
  onSaveCategory: (cat: FinanceCategory) => Promise<void>;
  onUpdateRate: (rate: CurrencyRate) => Promise<void>;
  onSaveSavingsGoal: (goal: SavingsGoal) => Promise<void>;
  onDeleteSavingsGoal: (id: string) => Promise<void>;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  RUB: '₽',
  USD: '$',
  EUR: '€',
  KZT: '₸',
  BYN: 'Br',
  CNY: '¥',
};

function formatAmount(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] || currency;
  return `${amount.toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ${sym}`;
}

function getTodayISO(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  primaryCurrency,
  categories,
  rates,
  transactions,
  savingsGoals,
  onAddTransaction,
  onDeleteTransaction,
  onSaveCategory,
  onUpdateRate,
  onSaveSavingsGoal,
  onDeleteSavingsGoal,
}) => {
  const [subTab, setSubTab] = useState<'overview' | 'savings'>('overview');
  const [period, setPeriod] = useState<'7d' | '30d' | 'all'>('30d');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Модалка новой операции
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCurrency, setTxCurrency] = useState(primaryCurrency);
  const [txCategoryId, setTxCategoryId] = useState('');
  const [txDate, setTxDate] = useState(getTodayISO());
  const [txComment, setTxComment] = useState('');

  // Модалка новой категории
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');
  const [newCatColor, setNewCatColor] = useState('#10b981');

  // Модалка курсов валют
  const [ratesModalOpen, setRatesModalOpen] = useState(false);
  const [editCurrencyCode, setEditCurrencyCode] = useState('USD');
  const [editCurrencyRate, setEditCurrencyRate] = useState('92');

  // Модалка создания копилки
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalInitial, setGoalInitial] = useState('');
  const [goalCurrency, setGoalCurrency] = useState(primaryCurrency);

  // Модалка пополнения / снятия копилки
  const [adjustGoal, setAdjustGoal] = useState<SavingsGoal | null>(null);
  const [adjustMode, setAdjustMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [adjustAmount, setAdjustAmount] = useState('');

  const availableCurrencies = useMemo(() => {
    const set = new Set<string>([primaryCurrency, 'RUB', 'USD', 'EUR']);
    rates.forEach((r) => set.add(r.code));
    return Array.from(set);
  }, [primaryCurrency, rates]);

  const getRateInfo = (code: string): CurrencyRate => {
    if (code === primaryCurrency) {
      return { code, rateToPrimary: 1, updatedAt: getTodayISO() };
    }
    const found = rates.find((r) => r.code === code);
    return found || { code, rateToPrimary: 1, updatedAt: getTodayISO() };
  };

  // Остатки по каждой валюте отдельно
  const currencyBalances = useMemo(() => {
    const map: Record<string, number> = {};
    for (const tx of transactions) {
      const sign = tx.type === 'income' ? 1 : -1;
      map[tx.currency] = Math.round(((map[tx.currency] || 0) + sign * tx.amount) * 100) / 100;
    }
    return map;
  }, [transactions]);

  // Общий капитал в основной валюте (с конвертацией по курсу)
  const totalBalanceInPrimary = useMemo(() => {
    let sum = 0;
    for (const [code, bal] of Object.entries(currencyBalances)) {
      const rate = getRateInfo(code).rateToPrimary;
      sum += bal * rate;
    }
    return Math.round(sum * 100) / 100;
  }, [currencyBalances, rates, primaryCurrency]);

  // Фильтрация операций по периоду и категории
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const cutoff = new Date();
    if (period === '7d') cutoff.setDate(now.getDate() - 7);
    if (period === '30d') cutoff.setDate(now.getDate() - 30);
    const cutoffISO = cutoff.toISOString().split('T')[0];

    return transactions
      .filter((tx) => {
        if (period !== 'all' && tx.date < cutoffISO) return false;
        if (filterCategory !== 'all' && tx.categoryId !== filterCategory) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, period, filterCategory]);

  const periodStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      const converted = tx.amount * tx.rateToPrimary;
      if (tx.type === 'income') income += converted;
      else expense += converted;
    }
    return {
      income: Math.round(income),
      expense: Math.round(expense),
      net: Math.round(income - expense),
    };
  }, [filteredTransactions]);

  // Аналитика расходов по категориям
  const expenseByCategory = useMemo(() => {
    const totals: Record<string, number> = {};
    let totalExp = 0;
    for (const tx of filteredTransactions) {
      if (tx.type !== 'expense') continue;
      const val = tx.amount * tx.rateToPrimary;
      totals[tx.categoryId] = (totals[tx.categoryId] || 0) + val;
      totalExp += val;
    }

    return Object.entries(totals)
      .map(([catId, sum]) => {
        const cat = categories.find((c) => c.id === catId);
        return {
          categoryId: catId,
          name: cat?.name || 'Без категории',
          color: cat?.color || '#64748b',
          amount: Math.round(sum),
          percent: totalExp > 0 ? Math.round((sum / totalExp) * 100) : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions, categories]);

  // Итого в накоплениях (в основной валюте)
  const totalSavingsInPrimary = useMemo(() => {
    return Math.round(
      savingsGoals.reduce((acc, g) => {
        const rate = getRateInfo(g.currency).rateToPrimary;
        return acc + g.currentAmount * rate;
      }, 0)
    );
  }, [savingsGoals, rates, primaryCurrency]);

  const openNewTransaction = (type: TransactionType) => {
    setTxType(type);
    setTxAmount('');
    setTxCurrency(primaryCurrency);
    const firstCat = categories.find((c) => c.type === type);
    setTxCategoryId(firstCat?.id || '');
    setTxDate(getTodayISO());
    setTxComment('');
    setTxModalOpen(true);
  };

  const handleSaveTx = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(txAmount);
    if (!num || num <= 0) return;

    const rateInfo = getRateInfo(txCurrency);
    const fallbackCat = categories.find((c) => c.type === txType)?.id || 'cat_other_exp';

    await onAddTransaction({
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: txType,
      amount: num,
      currency: txCurrency,
      rateToPrimary: rateInfo.rateToPrimary,
      rateDate: rateInfo.updatedAt,
      categoryId: txCategoryId || fallbackCat,
      date: txDate,
      comment: txComment.trim(),
      createdAt: new Date().toISOString(),
    });
    setTxModalOpen(false);
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const created: FinanceCategory = {
      id: `cat_custom_${Date.now()}`,
      name: newCatName.trim(),
      type: newCatType,
      icon: 'Tag',
      color: newCatColor,
      isCustom: true,
    };
    await onSaveCategory(created);
    setNewCatName('');
    setCatModalOpen(false);
  };

  const handleSaveRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = editCurrencyCode.trim().toUpperCase();
    const val = Number(editCurrencyRate);
    if (!code || !val || val <= 0) return;
    await onUpdateRate({
      code,
      rateToPrimary: val,
      updatedAt: getTodayISO(),
    });
    setRatesModalOpen(false);
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const target = Math.max(1, Number(goalTarget) || 0);
    const current = Math.max(0, Number(goalInitial) || 0);

    await onSaveSavingsGoal({
      id: `sav_${Date.now()}`,
      title: goalTitle.trim(),
      targetAmount: target,
      currentAmount: current,
      currency: goalCurrency,
      updatedAt: getTodayISO(),
      createdAt: new Date().toISOString(),
    });

    setGoalTitle('');
    setGoalTarget('');
    setGoalInitial('');
    setGoalModalOpen(false);
  };

  const handleAdjustGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustGoal) return;
    const delta = Math.max(0, Number(adjustAmount) || 0);
    if (delta <= 0) return;

    const nextAmount =
      adjustMode === 'deposit'
        ? adjustGoal.currentAmount + delta
        : Math.max(0, adjustGoal.currentAmount - delta);

    await onSaveSavingsGoal({
      ...adjustGoal,
      currentAmount: Math.round(nextAmount * 100) / 100,
      updatedAt: getTodayISO(),
    });
    setAdjustGoal(null);
    setAdjustAmount('');
  };

  return (
    <div className="section-stack">
      {/* Переключатель: Операции / Накопления */}
      <div className="segmented-control">
        <button
          type="button"
          className={`seg-btn ${subTab === 'overview' ? 'active' : ''}`}
          onClick={() => setSubTab('overview')}
        >
          <Wallet size={16} />
          <span>Баланс и операции</span>
        </button>
        <button
          type="button"
          className={`seg-btn ${subTab === 'savings' ? 'active' : ''}`}
          onClick={() => setSubTab('savings')}
        >
          <PiggyBank size={16} />
          <span>Накопления ({savingsGoals.length})</span>
        </button>
      </div>

      {subTab === 'overview' && (
        <>
          {/* Главная карточка баланса */}
          <div className="hero-card">
            <div className="hero-card-top">
              <div>
                <span className="eyebrow">Рабочий баланс ({primaryCurrency})</span>
                <h2 className="hero-number">{formatAmount(totalBalanceInPrimary, primaryCurrency)}</h2>
              </div>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setRatesModalOpen(true)}
              >
                <RefreshCw size={14} />
                <span>Курсы</span>
              </button>
            </div>

            {/* Кошельки по валютам */}
            {Object.keys(currencyBalances).length > 0 && (
              <div className="currency-pills-row">
                {Object.entries(currencyBalances).map(([code, bal]) => {
                  const rate = getRateInfo(code);
                  return (
                    <div key={code} className="currency-chip">
                      <strong>{formatAmount(bal, code)}</strong>
                      {code !== primaryCurrency && (
                        <span>
                          курс {rate.rateToPrimary} {primaryCurrency} ({rate.updatedAt})
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="finance-action-row">
              <button
                type="button"
                className="btn-income"
                onClick={() => openNewTransaction('income')}
              >
                <ArrowDownLeft size={18} />
                <span>Доход</span>
              </button>
              <button
                type="button"
                className="btn-expense"
                onClick={() => openNewTransaction('expense')}
              >
                <ArrowUpRight size={18} />
                <span>Расход</span>
              </button>
            </div>
          </div>

          {/* Фильтр периода и статистика */}
          <div className="surface-card">
            <div className="card-header-row">
              <h3 className="card-title">Статистика за период</h3>
              <div className="mini-tabs">
                {[
                  { id: '7d', label: '7 дн' },
                  { id: '30d', label: '30 дн' },
                  { id: 'all', label: 'Всё' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`mini-tab ${period === p.id ? 'active' : ''}`}
                    onClick={() => setPeriod(p.id as '7d' | '30d' | 'all')}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="hero-stats-row">
              <div className="mini-stat">
                <span className="mini-stat-val text-green">
                  +{formatAmount(periodStats.income, primaryCurrency)}
                </span>
                <span className="mini-stat-lbl">Доходы</span>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-val text-red">
                  -{formatAmount(periodStats.expense, primaryCurrency)}
                </span>
                <span className="mini-stat-lbl">Расходы</span>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-val">
                  {formatAmount(periodStats.net, primaryCurrency)}
                </span>
                <span className="mini-stat-lbl">Итог</span>
              </div>
            </div>

            {expenseByCategory.length > 0 && (
              <div className="category-bars">
                {expenseByCategory.map((item) => (
                  <div key={item.categoryId} className="cat-bar-item">
                    <div className="cat-bar-top">
                      <span>{item.name}</span>
                      <strong>
                        {formatAmount(item.amount, primaryCurrency)} ({item.percent}%)
                      </strong>
                    </div>
                    <div className="progress-track-sm">
                      <div
                        className="progress-fill-accent"
                        style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* История операций */}
          <div className="surface-card">
            <div className="card-header-row">
              <h3 className="card-title">История операций</h3>
              <button
                type="button"
                className="ghost-btn-sm"
                onClick={() => setCatModalOpen(true)}
              >
                <Tag size={14} />
                <span>+ Категория</span>
              </button>
            </div>

            <div className="chips-scroll">
              <button
                type="button"
                className={`chip-select ${filterCategory === 'all' ? 'active' : ''}`}
                onClick={() => setFilterCategory('all')}
              >
                Все
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`chip-select ${filterCategory === c.id ? 'active' : ''}`}
                  onClick={() => setFilterCategory(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {filteredTransactions.length === 0 ? (
              <p className="empty-text">За выбранный период операций пока нет.</p>
            ) : (
              <div className="entry-list">
                {filteredTransactions.map((tx) => {
                  const cat = categories.find((c) => c.id === tx.categoryId);
                  return (
                    <div key={tx.id} className="entry-row">
                      <div className="entry-main">
                        <div className="entry-name">
                          {cat?.name || 'Операция'}
                          {tx.comment ? ` · ${tx.comment}` : ''}
                        </div>
                        <div className="entry-meta">
                          {tx.date}
                          {tx.currency !== primaryCurrency
                            ? ` · курс ${tx.rateToPrimary} (${tx.rateDate})`
                            : ''}
                        </div>
                      </div>
                      <div className="entry-right">
                        <span
                          className={`entry-kcal ${
                            tx.type === 'income' ? 'text-green' : 'text-red'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatAmount(tx.amount, tx.currency)}
                        </span>
                        <button
                          type="button"
                          className="delete-icon-btn"
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label="Удалить операцию"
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
        </>
      )}

      {subTab === 'savings' && (
        <>
          <div className="hero-card">
            <div className="hero-card-top">
              <div>
                <span className="eyebrow">Отдельный резерв · Накопления</span>
                <h2 className="hero-number">
                  {formatAmount(totalSavingsInPrimary, primaryCurrency)}
                </h2>
              </div>
              <button
                type="button"
                className="add-circle-btn"
                onClick={() => {
                  setGoalCurrency(primaryCurrency);
                  setGoalModalOpen(true);
                }}
                aria-label="Новая копилка"
              >
                <Plus size={19} />
              </button>
            </div>
            <p className="card-subtitle">
              Копилки учитываются отдельно и не списываются с рабочего баланса.
            </p>
          </div>

          {savingsGoals.length === 0 ? (
            <div className="surface-card">
              <p className="empty-text">
                Создайте первую цель накопления (подушка безопасности, отпуск, крупная покупка).
              </p>
              <button
                type="button"
                className="primary-btn-full"
                onClick={() => setGoalModalOpen(true)}
              >
                Создать цель накопления
              </button>
            </div>
          ) : (
            savingsGoals.map((goal) => {
              const pct = Math.min(
                100,
                Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100)
              );
              return (
                <div key={goal.id} className="surface-card">
                  <div className="card-header-row">
                    <div>
                      <h3 className="card-title">{goal.title}</h3>
                      <p className="card-subtitle">
                        {formatAmount(goal.currentAmount, goal.currency)} из{' '}
                        {formatAmount(goal.targetAmount, goal.currency)} ({pct}%)
                      </p>
                    </div>
                    <button
                      type="button"
                      className="delete-icon-btn"
                      onClick={() => onDeleteSavingsGoal(goal.id)}
                      aria-label="Удалить цель"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="progress-track-lg">
                    <div className="progress-fill-accent" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="finance-action-row">
                    <button
                      type="button"
                      className="btn-income"
                      onClick={() => {
                        setAdjustGoal(goal);
                        setAdjustMode('deposit');
                        setAdjustAmount('');
                      }}
                    >
                      <TrendingUp size={16} />
                      <span>Пополнить</span>
                    </button>
                    <button
                      type="button"
                      className="ghost-btn-sm"
                      onClick={() => {
                        setAdjustGoal(goal);
                        setAdjustMode('withdraw');
                        setAdjustAmount('');
                      }}
                    >
                      <TrendingDown size={16} />
                      <span>Снять</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </>
      )}

      {/* Модалка добавления операции */}
      {txModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>{txType === 'income' ? 'Новый доход' : 'Новый расход'}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setTxModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTx} className="portion-editor">
              <div className="grid-2-inputs">
                <div>
                  <label className="field-label">Сумма *</label>
                  <input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    required
                    placeholder="0.00"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Валюта</label>
                  <select
                    value={txCurrency}
                    onChange={(e) => setTxCurrency(e.target.value)}
                    className="text-input"
                  >
                    {availableCurrencies.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="field-label">Категория</label>
              <select
                value={txCategoryId}
                onChange={(e) => setTxCategoryId(e.target.value)}
                className="text-input"
              >
                {categories
                  .filter((c) => c.type === txType)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>

              <label className="field-label">Дата</label>
              <input
                type="date"
                required
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="text-input"
              />

              <label className="field-label">Комментарий</label>
              <input
                type="text"
                placeholder="Например: продукты в Пятёрочке"
                value={txComment}
                onChange={(e) => setTxComment(e.target.value)}
                className="text-input"
              />

              <button type="submit" className="primary-btn-full">
                Сохранить операцию
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Модалка новой категории */}
      {catModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Новая категория</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setCatModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="portion-editor">
              <input
                type="text"
                required
                placeholder="Название категории"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="text-input"
              />
              <select
                value={newCatType}
                onChange={(e) => setNewCatType(e.target.value as TransactionType)}
                className="text-input"
              >
                <option value="expense">Расход</option>
                <option value="income">Доход</option>
              </select>
              <div className="color-row">
                {['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444'].map((clr) => (
                  <button
                    key={clr}
                    type="button"
                    className={`color-dot ${newCatColor === clr ? 'active' : ''}`}
                    style={{ backgroundColor: clr }}
                    onClick={() => setNewCatColor(clr)}
                  />
                ))}
              </div>
              <button type="submit" className="primary-btn-full">
                Добавить категорию
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Модалка курсов валют */}
      {ratesModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Курсы к {primaryCurrency}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setRatesModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveRate} className="portion-editor">
              <div className="grid-2-inputs">
                <div>
                  <label className="field-label">Валюта (код)</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="USD"
                    value={editCurrencyCode}
                    onChange={(e) => setEditCurrencyCode(e.target.value.toUpperCase())}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Курс в {primaryCurrency}</label>
                  <input
                    type="number"
                    step="0.0001"
                    inputMode="decimal"
                    required
                    value={editCurrencyRate}
                    onChange={(e) => setEditCurrencyRate(e.target.value)}
                    className="text-input"
                  />
                </div>
              </div>
              <button type="submit" className="primary-btn-full">
                Обновить курс на сегодня
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Модалка создания цели накопления */}
      {goalModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>Новая цель накопления</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setGoalModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateGoal} className="portion-editor">
              <input
                type="text"
                required
                placeholder="Название (например: Отпуск или Резерв)"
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
                    {availableCurrencies.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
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
              <button type="submit" className="primary-btn-full">
                Создать копилку
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Модалка пополнения / снятия копилки */}
      {adjustGoal && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <h3>
                {adjustMode === 'deposit' ? 'Пополнить' : 'Снять'}: {adjustGoal.title}
              </h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setAdjustGoal(null)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdjustGoalSubmit} className="portion-editor">
              <label className="field-label">Сумма ({adjustGoal.currency})</label>
              <input
                type="number"
                step="0.01"
                inputMode="decimal"
                required
                autoFocus
                placeholder="0.00"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                className="text-input"
              />
              <button type="submit" className="primary-btn-full">
                {adjustMode === 'deposit' ? 'Зачислить в копилку' : 'Снять из копилки'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
