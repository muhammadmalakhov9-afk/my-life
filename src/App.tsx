
import { useEffect, useMemo, useState } from 'react';
import {
  Home, Utensils, Wallet, CalendarDays, Users, Plus,
  Search, Bell, ChevronRight, TrendingUp, TrendingDown,
  Flame, Droplets, Beef, X, Check, Clock, Heart,
  ShoppingBag, NotebookPen, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import './style.css';

type Tab = 'Главная' | 'Питание' | 'Финансы' | 'Планы' | 'Семья';

type Food = {
  id: number;
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meal: string;
};

type Transaction = {
  id: number;
  title: string;
  amount: number;
  currency: string;
  type: 'income' | 'expense';
};

type Task = {
  id: number;
  title: string;
  done: boolean;
};

const tabs: { name: Tab; icon: typeof Home }[] = [
  { name: 'Главная', icon: Home },
  { name: 'Питание', icon: Utensils },
  { name: 'Финансы', icon: Wallet },
  { name: 'Планы', icon: CalendarDays },
  { name: 'Семья', icon: Users }
];

const initialFood: Food[] = [];
const initialTransactions: Transaction[] = [];
const initialTasks: Task[] = [];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [tab, setTab] = useState<Tab>('Главная');
  const [foods, setFoods] = useState<Food[]>(() => readStorage('mylife-foods', initialFood));
  const [transactions, setTransactions] = useState<Transaction[]>(() => readStorage('mylife-transactions', initialTransactions));
  const [tasks, setTasks] = useState<Task[]>(() => readStorage('mylife-tasks', initialTasks));
  const [foodName, setFoodName] = useState('');
  const [foodGrams, setFoodGrams] = useState('100');
  const [foodCalories, setFoodCalories] = useState('');
  const [foodProtein, setFoodProtein] = useState('');
  const [foodCarbs, setFoodCarbs] = useState('');
  const [foodFat, setFoodFat] = useState('');
  const [meal, setMeal] = useState('Завтрак');
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [transactionTitle, setTransactionTitle] = useState('');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('expense');
  const [currency, setCurrency] = useState('₽');
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);

  useEffect(() => localStorage.setItem('mylife-foods', JSON.stringify(foods)), [foods]);
  useEffect(() => localStorage.setItem('mylife-transactions', JSON.stringify(transactions)), [transactions]);
  useEffect(() => localStorage.setItem('mylife-tasks', JSON.stringify(tasks)), [tasks]);

  const totals = useMemo(() => foods.reduce(
    (sum, food) => ({
      calories: sum.calories + food.calories,
      protein: sum.protein + food.protein,
      carbs: sum.carbs + food.carbs,
      fat: sum.fat + food.fat
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  ), [foods]);

  const addFood = () => {
    if (!foodName.trim() || !Number(foodGrams) || foodCalories === '') return;
    const factor = Number(foodGrams) / 100;
    setFoods(old => [...old, {
      id: Date.now(),
      name: foodName.trim(),
      grams: Number(foodGrams),
      calories: Math.round(Number(foodCalories) * factor),
      protein: Number(foodProtein || 0) * factor,
      carbs: Number(foodCarbs || 0) * factor,
      fat: Number(foodFat || 0) * factor,
      meal
    }]);
    setFoodName('');
    setFoodGrams('100');
    setFoodCalories('');
    setFoodProtein('');
    setFoodCarbs('');
    setFoodFat('');
    setShowFoodForm(false);
  };

  const addTransaction = () => {
    if (!transactionTitle.trim() || !Number(transactionAmount)) return;
    setTransactions(old => [...old, {
      id: Date.now(),
      title: transactionTitle.trim(),
      amount: Number(transactionAmount),
      currency,
      type: transactionType
    }]);
    setTransactionTitle('');
    setTransactionAmount('');
    setShowTransactionForm(false);
  };

  const addTask = () => {
    if (!taskTitle.trim()) return;
    setTasks(old => [...old, { id: Date.now(), title: taskTitle.trim(), done: false }]);
    setTaskTitle('');
    setShowTaskForm(false);
  };

  const balance = transactions.reduce(
    (sum, item) => sum + (item.currency === '₽' ? (item.type === 'income' ? item.amount : -item.amount) : 0),
    0
  );

  const today = new Date().toLocaleDateString('ru-RU', {
    weekday: 'long', day: 'numeric', month: 'long'
  });

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand-mark">M</div>
        <div className="brand-copy">
          <span className="brand-name">MY LIFE</span>
          <span className="brand-subtitle">Твоя жизнь. В одном месте.</span>
        </div>
        <button className="header-icon" aria-label="Уведомления">
          <Bell size={20} />
        </button>
      </header>

      <main className="main-content">
        {tab === 'Главная' && (
          <>
            <section className="welcome-block">
              <p className="eyebrow">{today}</p>
              <h1>Твой день начинается здесь</h1>
              <p className="muted">Всё важное — под рукой.</p>
            </section>

            <section className="hero-card">
              <div className="hero-top">
                <div>
                  <span className="hero-label">ТВОЯ АКТИВНОСТЬ</span>
                  <h2>Сегодня</h2>
                </div>
                <div className="hero-icon"><Heart size={22} /></div>
              </div>
              <div className="hero-stats">
                <div>
                  <strong>{totals.calories}</strong>
                  <span>ккал съедено</span>
                </div>
                <div className="hero-divider" />
                <div>
                  <strong>{tasks.filter(t => !t.done).length}</strong>
                  <span>задач осталось</span>
                </div>
              </div>
              <button className="hero-button" onClick={() => setTab('Питание')}>
                Открыть дневник <ArrowUpRight size={17} />
              </button>
            </section>

            <div className="section-heading">
              <h2>Мои разделы</h2>
            </div>
            <section className="dashboard-grid">
              <button className="dashboard-card nutrition-card" onClick={() => setTab('Питание')}>
                <div className="tile-icon"><Utensils size={21} /></div>
                <span>Питание</span>
                <strong>{totals.calories} <small>ккал</small></strong>
                <span className="tile-caption">Дневник питания</span>
                <ChevronRight className="tile-arrow" size={18} />
              </button>
              <button className="dashboard-card finance-card" onClick={() => setTab('Финансы')}>
                <div className="tile-icon"><Wallet size={21} /></div>
                <span>Финансы</span>
                <strong>{balance.toLocaleString('ru-RU')} <small>₽</small></strong>
                <span className="tile-caption">Баланс операций</span>
                <ChevronRight className="tile-arrow" size={18} />
              </button>
              <button className="dashboard-card plans-card" onClick={() => setTab('Планы')}>
                <div className="tile-icon"><CalendarDays size={21} /></div>
                <span>Планы</span>
                <strong>{tasks.filter(t => !t.done).length}</strong>
                <span className="tile-caption">Активные задачи</span>
                <ChevronRight className="tile-arrow" size={18} />
              </button>
              <button className="dashboard-card family-card" onClick={() => setTab('Семья')}>
                <div className="tile-icon"><Users size={21} /></div>
                <span>Семья</span>
                <strong>Вместе</strong>
                <span className="tile-caption">События и воспоминания</span>
                <ChevronRight className="tile-arrow" size={18} />
              </button>
            </section>

            <div className="section-heading">
              <h2>Быстрые действия</h2>
            </div>
            <section className="quick-actions">
              <button onClick={() => { setTab('Питание'); setShowFoodForm(true); }}>
                <Plus size={18} /> Добавить еду
              </button>
              <button onClick={() => { setTab('Финансы'); setShowTransactionForm(true); }}>
                <Plus size={18} /> Операция
              </button>
              <button onClick={() => { setTab('Планы'); setShowTaskForm(true); }}>
                <Plus size={18} /> Задача
              </button>
            </section>
          </>
        )}

        {tab === 'Питание' && (
          <>
            <section className="page-heading">
              <p className="eyebrow">ТВОЙ ДНЕВНИК</p>
              <h1>Питание</h1>
              <p className="muted">Следи за рационом и КБЖУ.</p>
            </section>
            <section className="calorie-card">
              <div className="calorie-ring">
                <div className="ring-inner">
                  <Flame size={22} />
                  <strong>{totals.calories}</strong>
                  <span>ккал</span>
                </div>
              </div>
              <div className="calorie-caption">
                <span>Съедено сегодня</span>
                <strong>Твой дневник</strong>
                <small>Добавляй продукты, чтобы считать рацион.</small>
              </div>
            </section>
            <section className="macro-grid">
              <div className="macro-card"><Beef size={19} /><strong>{totals.protein.toFixed(1)} г</strong><span>Белки</span></div>
              <div className="macro-card"><Droplets size={19} /><strong>{totals.fat.toFixed(1)} г</strong><span>Жиры</span></div>
              <div className="macro-card"><TrendingUp size={19} /><strong>{totals.carbs.toFixed(1)} г</strong><span>Углеводы</span></div>
            </section>
            <div className="section-heading">
              <h2>Рацион</h2>
              <button className="text-action" onClick={() => setShowFoodForm(true)}><Plus size={17} /> Добавить</button>
            </div>
            {showFoodForm && (
              <section className="form-card">
                <div className="form-title"><h3>Новый продукт</h3><button className="close-button" onClick={() => setShowFoodForm(false)}><X size={19}/></button></div>
                <input placeholder="Название продукта" value={foodName} onChange={e => setFoodName(e.target.value)} />
                <label>Приём пищи</label>
                <select value={meal} onChange={e => setMeal(e.target.value)}>
                  <option>Завтрак</option><option>Обед</option><option>Ужин</option><option>Перекус</option>
                </select>
                <label>Вес, граммы</label>
                <input type="number" placeholder="100" value={foodGrams} onChange={e => setFoodGrams(e.target.value)} />
                <div className="form-grid">
                  <input type="number" placeholder="Ккал на 100 г" value={foodCalories} onChange={e => setFoodCalories(e.target.value)} />
                  <input type="number" placeholder="Белки" value={foodProtein} onChange={e => setFoodProtein(e.target.value)} />
                  <input type="number" placeholder="Углеводы" value={foodCarbs} onChange={e => setFoodCarbs(e.target.value)} />
                  <input type="number" placeholder="Жиры" value={foodFat} onChange={e => setFoodFat(e.target.value)} />
                </div>
                <p className="form-hint">Пищевая ценность указывается на 100 г продукта.</p>
                <button className="primary-button" onClick={addFood}>Сохранить продукт</button>
              </section>
            )}
            {['Завтрак', 'Обед', 'Ужин', 'Перекус'].map(mealName => (
              <section className="meal-card" key={mealName}>
                <div className="meal-heading"><h3>{mealName}</h3><span>{foods.filter(f => f.meal === mealName).reduce((s, f) => s + f.calories, 0)} ккал</span></div>
                {foods.filter(f => f.meal === mealName).length === 0 ? (
                  <button className="empty-meal" onClick={() => { setMeal(mealName); setShowFoodForm(true); }}><Plus size={17}/> Добавить продукт</button>
                ) : foods.filter(f => f.meal === mealName).map(food => (
                  <div className="food-row" key={food.id}>
                    <div><strong>{food.name}</strong><span>{food.grams} г · Б {food.protein.toFixed(1)} · Ж {food.fat.toFixed(1)} · У {food.carbs.toFixed(1)}</span></div>
                    <strong>{food.calories} ккал</strong>
                    <button className="remove-button" onClick={() => setFoods(old => old.filter(f => f.id !== food.id))}><X size={15}/></button>
                  </div>
                ))}
              </section>
            ))}
          </>
        )}

        {tab === 'Финансы' && (
          <>
            <section className="page-heading"><p className="eyebrow">ПОД КОНТРОЛЕМ</p><h1>Финансы</h1><p className="muted">Доходы, расходы и твой баланс.</p></section>
            <section className="balance-card">
              <span>Баланс в рублях</span>
              <strong>{balance.toLocaleString('ru-RU')} ₽</strong>
              <div className="balance-bottom"><span><TrendingUp size={16}/> Все операции</span><span>{transactions.length}</span></div>
            </section>
            <section className="finance-actions">
              <button onClick={() => { setTransactionType('income'); setShowTransactionForm(true); }}><ArrowDownRight size={19}/> Доход</button>
              <button onClick={() => { setTransactionType('expense'); setShowTransactionForm(true); }}><ArrowUpRight size={19}/> Расход</button>
            </section>
            {showTransactionForm && (
              <section className="form-card">
                <div className="form-title"><h3>Новая операция</h3><button className="close-button" onClick={() => setShowTransactionForm(false)}><X size={19}/></button></div>
                <div className="toggle-row"><button className={transactionType === 'income' ? 'selected' : ''} onClick={() => setTransactionType('income')}>Доход</button><button className={transactionType === 'expense' ? 'selected' : ''} onClick={() => setTransactionType('expense')}>Расход</button></div>
                <input placeholder="Название операции" value={transactionTitle} onChange={e => setTransactionTitle(e.target.value)} />
                <input type="number" placeholder="Сумма" value={transactionAmount} onChange={e => setTransactionAmount(e.target.value)} />
                <select value={currency} onChange={e => setCurrency(e.target.value)}><option>₽</option><option>$</option><option>€</option></select>
                <button className="primary-button" onClick={addTransaction}>Сохранить операцию</button>
              </section>
            )}
            <div className="section-heading"><h2>История операций</h2></div>
            <section className="list-card">
              {transactions.length === 0 ? <p className="empty-state">Пока нет операций. Добавь первый доход или расход.</p> : [...transactions].reverse().map(item => (
                <div className="transaction-row" key={item.id}>
                  <div className={`transaction-icon ${item.type}`} >{item.type === 'income' ? <TrendingUp size={19}/> : <ShoppingBag size={19}/>}</div>
                  <div className="transaction-info"><strong>{item.title}</strong><span>{item.type === 'income' ? 'Доход' : 'Расход'}</span></div>
                  <strong className={item.type === 'income' ? 'positive' : 'negative'}>{item.type === 'income' ? '+' : '−'}{item.amount.toLocaleString('ru-RU')} {item.currency}</strong>
                  <button className="remove-button" onClick={() => setTransactions(old => old.filter(t => t.id !== item.id))}><X size={15}/></button>
                </div>
              ))}
            </section>
          </>
        )}

        {tab === 'Планы' && (
          <>
            <section className="page-heading"><p className="eyebrow">ТВОИ ЦЕЛИ</p><h1>Планы</h1><p className="muted">Не забывай о том, что важно.</p></section>
            <section className="plans-summary">
              <div><strong>{tasks.filter(t => !t.done).length}</strong><span>Осталось</span></div>
              <div><strong>{tasks.filter(t => t.done).length}</strong><span>Выполнено</span></div>
              <div><strong>{tasks.length}</strong><span>Всего задач</span></div>
            </section>
            <div className="section-heading"><h2>Мои задачи</h2><button className="text-action" onClick={() => setShowTaskForm(true)}><Plus size={17}/> Добавить</button></div>
            {showTaskForm && <section className="form-card"><div className="form-title"><h3>Новая задача</h3><button className="close-button" onClick={() => setShowTaskForm(false)}><X size={19}/></button></div><input placeholder="Что нужно сделать?" value={taskTitle} onChange={e => setTaskTitle(e.target.value)}/><button className="primary-button" onClick={addTask}>Добавить задачу</button></section>}
            <section className="list-card">
              {tasks.length === 0 ? <p className="empty-state">Здесь пока пусто. Добавь свою первую задачу.</p> : tasks.map(task => (
                <div className="task-row" key={task.id}>
                  <button className={`task-check ${task.done ? 'checked' : ''}`} onClick={() => setTasks(old => old.map(t => t.id === task.id ? {...t, done: !t.done} : t))}>{task.done && <Check size={15}/>}</button>
                  <span className={task.done ? 'task-done' : ''}>{task.title}</span>
                  <button className="remove-button" onClick={() => setTasks(old => old.filter(t => t.id !== task.id))}><X size={15}/></button>
                </div>
              ))}
            </section>
            <section className="note-card"><NotebookPen size={21}/><div><strong>Идеи и заметки</strong><span>Скоро здесь появится твой личный блокнот.</span></div><ChevronRight size={18}/></section>
          </>
        )}

        {tab === 'Семья' && (
          <>
            <section className="page-heading"><p className="eyebrow">САМОЕ ДОРОГОЕ</p><h1>Семья</h1><p className="muted">Важные моменты и общие планы.</p></section>
            <section className="family-banner">
              <div className="family-art"><Heart size={32}/></div>
              <h2>Всё важное — вместе</h2>
              <p>Семейные события, памятные даты и планы в одном месте.</p>
            </section>
            <section className="dashboard-grid">
              <div className="dashboard-card family-card"><div className="tile-icon"><CalendarDays size={21}/></div><span>Календарь</span><strong>События</strong><span className="tile-caption">Семейные даты</span></div>
              <div className="dashboard-card nutrition-card"><div className="tile-icon"><Heart size={21}/></div><span>Воспоминания</span><strong>Фото</strong><span className="tile-caption">Ваши моменты</span></div>
              <div className="dashboard-card plans-card"><div className="tile-icon"><ShoppingBag size={21}/></div><span>Покупки</span><strong>Список</strong><span className="tile-caption">Всё необходимое</span></div>
              <div className="dashboard-card finance-card"><div className="tile-icon"><Users size={21}/></div><span>Семья</span><strong>Рядом</strong><span className="tile-caption">Общие планы</span></div>
            </section>
            <section className="note-card"><Heart size={21}/><div><strong>Семейный раздел</strong><span>Следующим этапом добавим сохранение событий, фотографий и списков покупок.</span></div></section>
          </>
        )}
      </main>

      <nav className="bottom-nav">
        {tabs.map(({ name, icon: Icon }) => (
          <button key={name} className={tab === name ? 'nav-item active' : 'nav-item'} onClick={() => setTab(name)}>
            <Icon size={21} strokeWidth={tab === name ? 2.5 : 1.8}/>
            <span>{name}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;

