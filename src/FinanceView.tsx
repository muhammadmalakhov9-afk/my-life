import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Filter,
  X,
  Wallet,
  TrendingUp,
} from 'lucide-react';
import {
  CurrencyRate,
  FinanceCategory,
  FinanceTransaction,
  TransactionType,
  UserProfile,
} from './types';
import { getTodayISO } from './db';

interface FinanceViewProps {
  profile: UserProfile;
  categories: FinanceCategory[];
  rates: CurrencyRate[];
  transactions: FinanceTransaction[];
  onAddTransaction: (tx: FinanceTransaction) => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
  onAddCategory: (cat: FinanceCategory) => Promise<void>;
  onSaveRate: (rate: CurrencyRate) => Promise<void>;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  RUB: '₽',
  USD: '$',
  EUR: '€',
  KZT: '₸',
  BYN: 'Br',
  AED: 'AED',
};

function formatMoney(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] || currency;
  const formatted = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} ${sym}`;
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  profile,
  categories,
  rates,
  transactions,
  onAddTransaction,
  onDeleteTransaction,
  onAddCategory,
  onSaveRate,
}) => {
  const [period, setPeriod] = useState<'month' | 'week' | 'all'>('month');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const [txModalType, setTxModalType] = useState<TransactionType | null>(null);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(profile.primaryCurrency || 'RUB');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [comment, setComment] = useState('');

  // Новая пользовательская категория
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');
  const [newCatColor, setNewCatColor] = useState('#10b981');

  // Курсы валют
  const [ratesModalOpen, setRatesModalOpen] = useState(false);
  const [rateCode, setRateCode] = useState('USD');
  const [rateValue, setRateValue] = useState('');

  const primaryCurrency = profile.primaryCurrency || 'RUB';

  const rateMap = useMemo(() => {
    const map: Record<string, CurrencyRate> = {};
    for (const r of rates) {
      map[r.code] = r;
    }
    if (!map[primaryCurrency]) {
      map[primaryCurrency] = {
        code: primaryCurrency,
        rateToPrimary: 1,
        updatedAt: getTodayISO(),
      };
    }
    return map;
  }, [rates, primaryCurrency]);

  // Остатки по каждой валюте отдельно (без смешивания)
  const balancesByCurrency = useMemo(() => {
    const map: Record<string, number> = {};
    for (const tx of transactions) {
      const sign = tx.type === 'income' ? 1 : -1;
      map[tx.currency] = (map[tx.currency] || 0) + sign * tx.amount;
    }
    return Object.entries(map).filter(([, val]) => val !== 0 || map[primaryCurrency] !== undefined);
  }, [transactions, primaryCurrency]);

  // Общий баланс в основной валюте через конвертацию по зафиксированному курсу
  const totalBalancePrimary = useMemo(() => {
    return transactions.reduce((sum, tx) => {
      const sign = tx.type === 'income' ? 1 : -1;
      const rate = tx.currency === primaryCurrency ? 1 : tx.rateToPrimary || 1;
      return sum + sign * tx.amount * rate;
    }, 0);
  }, [transactions, primaryCurrency]);

  // Фильтрация операций по периоду и категории
  const filteredTransactions = useMemo(() => {
    const today = getTodayISO();
    const currentMonthPrefix = today.slice(0, 7);

    const sevenDaysAgo = (() => {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      return d.toISOString().split('T')[0];
    })();

    return transactions
      .filter((tx) => {
        if (period === 'month' && !tx.date.startsWith(currentMonthPrefix)) return false;
        if (period === 'week' && tx.date < sevenDaysAgo) return false;
        if (filterCategory !== 'all' && tx.categoryId !== filterCategory) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, period, filterCategory]);

  // Доходы и расходы за выбранный период (в основной валюте)
  const periodSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      const rate = tx.currency === primaryCurrency ? 1 : tx.rateToPrimary || 1;
      const val = tx.amount * rate;
      if (tx.type === 'income') income += val;
      else expense += val;
    }
    return {
      income: Math.round(income * 100) / 100,
      expense: Math.round(expense * 100) / 100,
      net: Math.round((income - expense) * 100) / 100,
    };
  }, [filteredTransactions, primaryCurrency]);

  // Расходы по категориям для наглядной диаграммы
  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    let totalExp = 0;
    for (const tx of filteredTransactions) {
      if (tx.type !== 'expense') continue;
      const rate = tx.currency === primaryCurrency ? 1 : tx.rateToPrimary || 1;
      const val = tx.amount * rate;
      map[tx.categoryId] = (map[tx.categoryId] || 0) + val;
      totalExp += val;
    }

    return Object.entries(map)
      .map(([catId, amountPrimary]) => {
        const cat = categories.find((c) => c.id === catId);
        return {
          categoryId: catId,
          name: cat?.name || 'Без категории',
          color: cat?.color || '#64748b',
          amount: Math.round(amountPrimary * 100) / 100,
          percent: totalExp > 0 ? Math.round((amountPrimary / totalExp) * 100) : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions, categories, primaryCurrency]);

  const openTransactionModal = (type: TransactionType) => {
    setTxModalType(type);
    setAmount('');
    setCurrency(primaryCurrency);
    const firstCat = categories.find((c) => c.type === type);
    setCategoryId(firstCat ? firstCat.id : '');
    setDate(getTodayISO());
    setComment('');
  };

  const handleSaveTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txModalType) return;
    const numAmount = Math.max(0.01, Number(amount.replace(',', '.')) || 0);
    if (numAmount <= 0) return;

    const currentRateObj = rateMap[currency];
    const rateToPrimary = currency === primaryCurrency ? 1 : currentRateObj?.rateToPrimary || 1;
    const rateDate = currentRateObj?.updatedAt || getTodayISO();

    const tx: FinanceTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: txModalType,
      amount: numAmount,
      currency,
      rateToPrimary,
      rateDate,
      categoryId: categoryId || (txModalType === 'expense' ? 'cat_other_exp' : 'cat_other_inc'),
      date,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    await onAddTransaction(tx);
    setTxModalType(null);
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
    await onAddCategory(created);
    setNewCatName('');
    setCatModalOpen(false);
    if (txModalType === created.type) {
      setCategoryId(created.id);
    }
  };

  const handleUpdateRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(rateValue.replace(',', '.'));
    if (!rateCode.trim() || !num || num <= 0) return;
    await onSaveRate({
      code: rateCode.trim().toUpperCase(),
      rateToPrimary: num,
      updatedAt: getTodayISO(),
    });
    setRateValue('');
    setRatesModalOpen(false);
  };

  const availableCurrencies = useMemo(() => {
    const set = new Set<string>([primaryCurrency, 'RUB', 'USD', 'EUR', ...rates.map((r) => r.code)]);
    return Array.from(set);
  }, [primaryCurrency, rates]);

  return (
    <div className="section-stack">
      {/* Главная карточка баланса */}
      <div className="hero-card">
        <div className="hero-card-top">
          <div>
            <span className="eyebrow">Общий капитал (по курсу)</span>
            <h2 className="hero-number">{formatMoney(totalBalancePrimary, primaryCurrency)}</h2>
          </div>
          <button
            type="button"
            className="pill-btn"
            onClick={() => {
              setRateCode('USD');
              setRateValue(String(rateMap['USD']?.rateToPrimary || ''));
              setRatesModalOpen(true);
            }}
          >
            <RefreshCw size={13} />
            <span>Курсы</span>
          </button>
        </div>

        {/* Раздельные остатки по каждой валюте */}
        {balancesByCurrency.length > 0 && (
          <div className="currency-wallets-row">
            {balancesByCurrency.map(([curr, val]) => (
              <div key={curr} className="wallet-chip">
                <span className="wallet-code">{curr}</span>
                <strong>{formatMoney(val, curr)}</strong>
              </div>
            ))}
          </div>
        )}

        <div className="finance-cta-row">
          <button
            type="button"
            className="finance-btn-income"
            onClick={() => openTransactionModal('income')}
          >
            <ArrowDownLeft size={18} />
            <span>Доход</span>
          </button>
          <button
            type="button"
            className="finance-btn-expense"
            onClick={() => openTransactionModal('expense')}
          >
            <ArrowUpRight size={18} />
            <span>Расход</span>
          </button>
        </div>
      </div>

      {/* Переключатель периода и сводка */}
      <div className="surface-card">
        <div className="segmented-control">
          <button
            type="button"
            className={period === 'week' ? 'active' : ''}
            onClick={() => setPeriod('week')}
          >
            7 дней
          </button>
          <button
            type="button"
            className={period === 'month' ? 'active' : ''}
            onClick={() => setPeriod('month')}
          >
            Этот месяц
          </button>
          <button
            type="button"
            className={period === 'all' ? 'active' : ''}
            onClick={() => setPeriod('all')}
          >
            Всё время
          </button>
        </div>

        <div className="stats-3-grid" style={{ marginTop: '14px' }}>
          <div className="stat-mini">
            <span className="stat-val text-positive">
              +{formatMoney(periodSummary.income, primaryCurrency)}
            </span>
            <span className="stat-lbl">Доходы</span>
          </div>
          <div className="stat-mini">
            <span className="stat-val text-negative">
              -{formatMoney(periodSummary.expense, primaryCurrency)}
            </span>
            <span className="stat-lbl">Расходы</span>
          </div>
          <div className="stat-mini">
            <span className="stat-val">{formatMoney(periodSummary.net, primaryCurrency)}</span>
            <span className="stat-lbl">Итог периода</span>
          </div>
        </div>

        {/* График расходов по категориям */}
        {expenseByCategory.length > 0 && (
          <div className="category-chart-block">
            <div className="block-label" style={{ marginTop: '16px' }}>
              Структура расходов
            </div>
            <div className="stacked-bar">
              {expenseByCategory.map((item) => (
                <div
                  key={item.categoryId}
                  style={{
                    width: `${Math.max(4, item.percent)}%`,
                    backgroundColor: item.color,
                  }}
                  title={`${item.name}: ${item.percent}%`}
                />
              ))}
            </div>

            <div className="category-breakdown-list">
              {expenseByCategory.map((item) => (
                <div key={item.categoryId} className="cat-stat-row">
                  <div className="cat-stat-left">
                    <span
                      className="color-dot"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}</span>
                  </div>
                  <div className="cat-stat-right">
                    <strong>{formatMoney(item.amount, primaryCurrency)}</strong>
                    <span className="cat-pct">{item.percent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* История операций с фильтром */}
      <div className="surface-card">
        <div className="card-row-header">
          <div>
            <h3 className="card-title">История операций</h3>
            <p className="card-sub">Записей: {filteredTransactions.length}</p>
          </div>
          <button
            type="button"
            className="ghost-btn-sm"
            onClick={() => setCatModalOpen(true)}
          >
            <Plus size={14} />
            <span>Категория</span>
          </button>
        </div>

        <div className="filter-bar">
          <Filter size={15} className="text-muted" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="filter-select"
          >
            <option value="all">Все категории</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat.type === 'income' ? 'доход' : 'расход'})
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
              const isForeign = tx.currency !== primaryCurrency;
              const converted = Math.round(tx.amount * tx.rateToPrimary * 100) / 100;

              return (
                <div key={tx.id} className="entry-row">
                  <div className="tx-left">
                    <span
                      className="tx-badge-dot"
                      style={{ backgroundColor: cat?.color || '#64748b' }}
                    />
                    <div className="entry-info">
                      <div className="entry-title">
                        {cat?.name || 'Операция'}
                        {tx.comment ? ` · ${tx.comment}` : ''}
                      </div>
                      <div className="entry-meta">
                        {tx.date}
                        {isForeign
                          ? ` · ≈ ${formatMoney(converted, primaryCurrency)} (курс ${tx.rateToPrimary} от ${tx.rateDate})`
                          : ''}
                      </div>
                    </div>
                  </div>
                  <div className="entry-right">
                    <span
                      className={`tx-amount ${
                        tx.type === 'income' ? 'text-positive' : 'text-negative'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatMoney(tx.amount, tx.currency)}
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

      {/* Модальное окно добавления дохода/расхода */}
      {txModalType && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <div className="modal-title-row">
                <Wallet size={19} className="text-accent" />
                <h3>{txModalType === 'income' ? 'Новый доход' : 'Новый расход'}</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setTxModalType(null)}
              >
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
                    {availableCurrencies.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {currency !== primaryCurrency && (
                <div className="info-banner">
                  Курс конвертации: 1 {currency} = {rateMap[currency]?.rateToPrimary || 1}{' '}
                  {primaryCurrency} (от {rateMap[currency]?.updatedAt || getTodayISO()})
                </div>
              )}

              <div>
                <div className="label-with-action">
                  <label className="field-label">Категория</label>
                  <button
                    type="button"
                    className="back-link-btn"
                    onClick={() => {
                      setNewCatType(txModalType);
                      setCatModalOpen(true);
                    }}
                  >
                    + Своя категория
                  </button>
                </div>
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
              </div>

              <div>
                <label className="field-label">Дата</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="text-input"
                />
              </div>

              <div>
                <label className="field-label">Комментарий</label>
                <input
                  type="text"
                  placeholder="Например: Пятёрочка, Яндекс Такси..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="text-input"
                />
              </div>

              <button type="submit" className="primary-btn-full">
                Сохранить операцию
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Модальное окно создания своей категории */}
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
                placeholder="Название категории *"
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
              <div>
                <label className="field-label">Цвет метки</label>
                <div className="chips-wrap">
                  {['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'].map(
                    (clr) => (
                      <button
                        key={clr}
                        type="button"
                        onClick={() => setNewCatColor(clr)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          backgroundColor: clr,
                          border: newCatColor === clr ? '3px solid #0f172a' : '2px solid transparent',
                        }}
                      />
                    )
                  )}
                </div>
              </div>
              <button type="submit" className="primary-btn-full">
                Создать категорию
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Модальное окно настройки курсов валют */}
      {ratesModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <div className="modal-title-row">
                <TrendingUp size={19} className="text-accent" />
                <h3>Курсы к {primaryCurrency}</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setRatesModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="entry-list" style={{ marginBottom: 14 }}>
              {rates
                .filter((r) => r.code !== primaryCurrency)
                .map((r) => (
                  <div key={r.code} className="entry-row">
                    <div>
                      <strong>1 {r.code}</strong> = {r.rateToPrimary} {primaryCurrency}
                      <div className="entry-meta">Обновлено: {r.updatedAt}</div>
                    </div>
                    <button
                      type="button"
                      className="ghost-btn-sm"
                      onClick={() => {
                        setRateCode(r.code);
                        setRateValue(String(r.rateToPrimary));
                      }}
                    >
                      Изменить
                    </button>
                  </div>
                ))}
            </div>

            <form onSubmit={handleUpdateRate} className="portion-editor">
              <div className="grid-2-inputs">
                <div>
                  <label className="field-label">Код валюты (USD, EUR...)</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={rateCode}
                    onChange={(e) => setRateCode(e.target.value.toUpperCase())}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Курс в {primaryCurrency}</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    placeholder="Например: 92.5"
                    value={rateValue}
                    onChange={(e) => setRateValue(e.target.value)}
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
    </div>
  );
};
