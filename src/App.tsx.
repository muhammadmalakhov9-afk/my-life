import { useEffect, useMemo, useState } from 'react';
import './style.css';

type Food = {
  id: number;
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meal: string;
  cooking: string;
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

type FamilyEvent = {
  id: number;
  title: string;
  date: string;
};

const today = new Date().toISOString().slice(0, 10);

function App() {
  const [tab, setTab] = useState('Главная');
  const [foods, setFoods] = useState<Food[]>(() => JSON.parse(localStorage.getItem('ml-foods') || '[]'));
  const [transactions, setTransactions] = useState<Transaction[]>(() => JSON.parse(localStorage.getItem('ml-money') || '[]'));
  const [tasks, setTasks] = useState<Task[]>(() => JSON.parse(localStorage.getItem('ml-tasks') || '[]'));
  const [events, setEvents] = useState<FamilyEvent[]>(() => JSON.parse(localStorage.getItem('ml-events') || '[]'));

  const [foodName, setFoodName] = useState('');
  const [grams, setGrams] = useState('100');
  const [kcal, setKcal] = useState('0');
  const [protein, setProtein] = useState('0');
  const [carbs, setCarbs] = useState('0');
  const [fat, setFat] = useState('0');
  const [meal, setMeal] = useState('Завтрак');
  const [cooking, setCooking] = useState('Не указано');

  const [moneyTitle, setMoneyTitle] = useState('');
  const [moneyAmount, setMoneyAmount] = useState('');
  const [currency, setCurrency] = useState('RUB');
  const [moneyType, setMoneyType] = useState<'income' | 'expense'>('expense');

  const [taskTitle, setTaskTitle] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(today);

  useEffect(() => localStorage.setItem('ml-foods', JSON.stringify(foods)), [foods]);
  useEffect(() => localStorage.setItem('ml-money', JSON.stringify(transactions)), [transactions]);
  useEffect(() => localStorage.setItem('ml-tasks', JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem('ml-events', JSON.stringify(events)), [events]);

  const totals = useMemo(() => foods.reduce((a, f) => ({
    calories: a.calories + f.calories * f.grams / 100,
    protein: a.protein + f.protein * f.grams / 100,
    carbs: a.carbs + f.carbs * f.grams / 100,
    fat: a.fat + f.fat * f.grams / 100,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [foods]);

  function addFood() {
    if (!foodName.trim() || Number(grams) <= 0) return;
    setFoods([...foods, {
      id: Date.now(), name: foodName, grams: Number(grams),
      calories: Number(kcal), protein: Number(protein), carbs: Number(carbs),
      fat: Number(fat), meal, cooking
    }]);
    setFoodName('');
  }

  function addTransaction() {
    if (!moneyTitle.trim() || Number(moneyAmount) <= 0) return;
    setTransactions([...transactions, {
      id: Date.now(), title: moneyTitle, amount: Number(moneyAmount),
      currency, type: moneyType
    }]);
    setMoneyTitle('');
    setMoneyAmount('');
  }

  function addTask() {
    if (!taskTitle.trim()) return;
    setTasks([...tasks, { id: Date.now(), title: taskTitle, done: false }]);
    setTaskTitle('');
  }

  function addEvent() {
    if (!eventTitle.trim()) return;
    setEvents([...events, { id: Date.now(), title: eventTitle, date: eventDate }]);
    setEventTitle('');
  }

  return (
    <main className="app">
      <header className="top">
        <div className="logo">MY LIFE</div>
        <div className="date">{new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' })}</div>
      </header>

      {tab === 'Главная' && (
        <section>
          <h1>Твой день</h1>
          <p className="muted">Всё важное — в одном месте.</p>
          <div className="grid">
            <button onClick={() => setTab('Питание')}>🥗<b>Питание</b><span>{Math.round(totals.calories)} ккал</span></button>
            <button onClick={() => setTab('Финансы')}>💳<b>Финансы</b><span>{transactions.length} операций</span></button>
            <button onClick={() => setTab('Планы')}>📅<b>Планы</b><span>{tasks.filter(t => !t.done).length} задач</span></button>
            <button onClick={() => setTab('Семья')}>🏠<b>Семья</b><span>{events.length} событий</span></button>
          </div>
        </section>
      )}

      {tab === 'Питание' && (
        <section>
          <h1>Питание</h1>
          <div className="hero"><strong>{Math.round(totals.calories)}</strong><span>ккал сегодня</span>
            <div className="macros">Б {totals.protein.toFixed(1)} г · Ж {totals.fat.toFixed(1)} г · У {totals.carbs.toFixed(1)} г</div>
          </div>
          <h2>Добавить продукт</h2>
          <input placeholder="Название продукта" value={foodName} onChange={e => setFoodName(e.target.value)} />
          <div className="formgrid">
            <label>Граммы<input type="number" value={grams} onChange={e => setGrams(e.target.value)} /></label>
            <label>Ккал на 100 г<input type="number" value={kcal} onChange={e => setKcal(e.target.value)} /></label>
            <label>Белки<input type="number" value={protein} onChange={e => setProtein(e.target.value)} /></label>
            <label>Жиры<input type="number" value={fat} onChange={e => setFat(e.target.value)} /></label>
            <label>Углеводы<input type="number" value={carbs} onChange={e => setCarbs(e.target.value)} /></label>
            <label>Приём пищи<select value={meal} onChange={e => setMeal(e.target.value)}>
              <option>Завтрак</option><option>Обед</option><option>Ужин</option><option>Перекус</option>
            </select></label>
            <label>Приготовление<select value={cooking} onChange={e => setCooking(e.target.value)}>
              <option>Не указано</option><option>Сырой</option><option>Варёный</option><option>Жареный</option><option>Запечённый</option><option>Тушёный</option><option>На гриле</option><option>На пару</option>
            </select></label>
          </div>
          <button className="primary" onClick={addFood}>Добавить в дневник</button>
          <h2>Мой дневник</h2>
          {foods.map(f => <article key={f.id}><b>{f.name}</b><span>{f.grams} г · {Math.round(f.calories * f.grams / 100)} ккал</span><small>{f.meal} · {f.cooking}</small><button className="delete" onClick={() => setFoods(foods.filter(x => x.id !== f.id))}>Удалить</button></article>)}
        </section>
      )}

      {tab === 'Финансы' && (
        <section>
          <h1>Финансы</h1>
          <div className="formgrid">
            <label>Операция<select value={moneyType} onChange={e => setMoneyType(e.target.value as 'income' | 'expense')}><option value="expense">Расход</option><option value="income">Доход</option></select></label>
            <label>Валюта<select value={currency} onChange={e => setCurrency(e.target.value)}><option>RUB</option><option>EUR</option><option>USD</option><option>TJS</option></select></label>
          </div>
          <input placeholder="Название операции" value={moneyTitle} onChange={e => setMoneyTitle(e.target.value)} />
          <input type="number" placeholder="Сумма" value={moneyAmount} onChange={e => setMoneyAmount(e.target.value)} />
          <button className="primary" onClick={addTransaction}>Сохранить операцию</button>
          {transactions.map(t => <article key={t.id}><b>{t.title}</b><span>{t.type === 'income' ? '+' : '−'}{t.amount} {t.currency}</span></article>)}
        </section>
      )}

      {tab === 'Планы' && (
        <section>
          <h1>Планы</h1>
          <input placeholder="Новая задача" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} />
          <button className="primary" onClick={addTask}>Добавить задачу</button>
          {tasks.map(t => <article key={t.id}><label><input type="checkbox" checked={t.done} onChange={() => setTasks(tasks.map(x => x.id === t.id ? { ...x, done: !x.done } : x))} />{t.title}</label><button className="delete" onClick={() => setTasks(tasks.filter(x => x.id !== t.id))}>Удалить</button></article>)}
        </section>
      )}

      {tab === 'Семья' && (
        <section>
          <h1>Семья</h1>
          <input placeholder="Семейное событие" value={eventTitle} onChange={e => setEventTitle(e.target.value)} />
          <label>Дата<input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} /></label>
          <button className="primary" onClick={addEvent}>Добавить событие</button>
          {events.map(ev => <article key={ev.id}><b>{ev.title}</b><span>{ev.date}</span></article>)}
        </section>
      )}

      <nav className="bottom">
        {['Главная', 'Питание', 'Финансы', 'Планы', 'Семья'].map(item =>
          <button className={tab === item ? 'active' : ''} key={item} onClick={() => setTab(item)}>{item}</button>
        )}
      </nav>
    </main>
  );
}

export default App;
