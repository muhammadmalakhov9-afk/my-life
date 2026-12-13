import React, { useMemo, useState } from 'react';
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Calendar as CalendarIcon,
  FileText,
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  Edit3,
  X,
  CheckSquare,
} from 'lucide-react';
import { NoteItem, TaskItem, TaskPriority } from './types';
import { getTodayISO } from './db';

interface PlansViewProps {
  tasks: TaskItem[];
  notes: NoteItem[];
  onSaveTask: (task: TaskItem) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onSaveNote: (note: NoteItem) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
}

const PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
  high: { label: 'Высокий', color: '#ef4444' },
  medium: { label: 'Средний', color: '#f59e0b' },
  low: { label: 'Низкий', color: '#10b981' },
};

function getMonthDaysGrid(year: number, monthIndex: number): Array<string | null> {
  const firstDay = new Date(year, monthIndex, 1);
  // Пн = 0 ... Вс = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: Array<string | null> = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push(`${year}-${mm}-${dd}`);
  }
  return cells;
}

export const PlansView: React.FC<PlansViewProps> = ({
  tasks,
  notes,
  onSaveTask,
  onDeleteTask,
  onSaveNote,
  onDeleteNote,
}) => {
  const today = getTodayISO();
  const [subTab, setSubTab] = useState<'tasks' | 'calendar' | 'notes'>('tasks');

  // Календарь
  const [calYear, setCalYear] = useState<number>(() => Number(today.slice(0, 4)));
  const [calMonth, setCalMonth] = useState<number>(() => Number(today.slice(5, 7)) - 1);
  const [selectedCalDate, setSelectedCalDate] = useState<string>(today);

  // Модалка задачи
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState(today);
  const [taskTime, setTaskTime] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');

  // История выполненных
  const [showCompleted, setShowCompleted] = useState(false);

  // Модалка заметки
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTag, setNoteTag] = useState('Идея');

  const activeTasks = useMemo(() => {
    const weight: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };
    return tasks
      .filter((t) => !t.completed)
      .sort((a, b) => {
        const dA = a.dueDate || '9999-12-31';
        const dB = b.dueDate || '9999-12-31';
        if (dA !== dB) return dA.localeCompare(dB);
        return weight[a.priority] - weight[b.priority];
      });
  }, [tasks]);

  const completedTasks = useMemo(() => {
    return tasks
      .filter((t) => t.completed)
      .sort((a, b) => (b.completedAt || b.createdAt).localeCompare(a.completedAt || a.createdAt));
  }, [tasks]);

  const calendarCells = useMemo(() => getMonthDaysGrid(calYear, calMonth), [calYear, calMonth]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, TaskItem[]> = {};
    for (const t of tasks) {
      if (!t.dueDate) continue;
      if (!map[t.dueDate]) map[t.dueDate] = [];
      map[t.dueDate].push(t);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = useMemo(
    () => tasksByDate[selectedCalDate] || [],
    [tasksByDate, selectedCalDate]
  );

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [notes]
  );

  const openNewTask = (presetDate?: string) => {
    setTaskTitle('');
    setTaskDate(presetDate || today);
    setTaskTime('');
    setTaskPriority('medium');
    setTaskModalOpen(true);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const item: TaskItem = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: taskTitle.trim(),
      dueDate: taskDate || undefined,
      dueTime: taskTime || undefined,
      priority: taskPriority,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    await onSaveTask(item);
    setTaskModalOpen(false);
  };

  const toggleTask = async (task: TaskItem) => {
    await onSaveTask({
      ...task,
      completed: !task.completed,
      completedAt: !task.completed ? new Date().toISOString() : undefined,
    });
  };

  const openNoteEditor = (existing?: NoteItem) => {
    if (existing) {
      setEditingNote(existing);
      setNoteTitle(existing.title);
      setNoteContent(existing.content);
      setNoteTag(existing.tag || 'Заметка');
    } else {
      setEditingNote(null);
      setNoteTitle('');
      setNoteContent('');
      setNoteTag('Идея');
    }
    setNoteModalOpen(true);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteContent.trim()) return;
    const now = new Date().toISOString();
    const item: NoteItem = {
      id: editingNote ? editingNote.id : `note_${Date.now()}`,
      title: noteTitle.trim() || 'Без названия',
      content: noteContent.trim(),
      tag: noteTag,
      createdAt: editingNote ? editingNote.createdAt : now,
      updatedAt: now,
    };
    await onSaveNote(item);
    setNoteModalOpen(false);
  };

  const shiftCalendarMonth = (delta: number) => {
    const dt = new Date(calYear, calMonth + delta, 1);
    setCalYear(dt.getFullYear());
    setCalMonth(dt.getMonth());
  };

  const monthTitle = new Date(calYear, calMonth, 1).toLocaleDateString('ru-RU', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="section-stack">
      {/* Переключатель подразделов */}
      <div className="segmented-control">
        <button
          type="button"
          className={subTab === 'tasks' ? 'active' : ''}
          onClick={() => setSubTab('tasks')}
        >
          Задачи ({activeTasks.length})
        </button>
        <button
          type="button"
          className={subTab === 'calendar' ? 'active' : ''}
          onClick={() => setSubTab('calendar')}
        >
          Календарь
        </button>
        <button
          type="button"
          className={subTab === 'notes' ? 'active' : ''}
          onClick={() => setSubTab('notes')}
        >
          Заметки ({notes.length})
        </button>
      </div>

      {/* ВКЛАДКА: ЗАДАЧИ */}
      {subTab === 'tasks' && (
        <>
          <div className="surface-card">
            <div className="card-row-header">
              <div>
                <h3 className="card-title">Активные задачи</h3>
                <p className="card-sub">
                  {activeTasks.length === 0 ? 'Все задачи выполнены' : `В работе: ${activeTasks.length}`}
                </p>
              </div>
              <button type="button" className="add-circle-btn" onClick={() => openNewTask()}>
                <Plus size={18} />
              </button>
            </div>

            {activeTasks.length === 0 ? (
              <p className="empty-hint">Добавьте задачу, чтобы ничего не забыть.</p>
            ) : (
              <div className="entry-list">
                {activeTasks.map((task) => {
                  const isOverdue = task.dueDate && task.dueDate < today;
                  return (
                    <div key={task.id} className="entry-row">
                      <button
                        type="button"
                        className="check-row-btn"
                        onClick={() => toggleTask(task)}
                      >
                        <Circle size={20} style={{ color: PRIORITY_META[task.priority].color }} />
                        <div className="entry-info">
                          <div className="entry-title">{task.title}</div>
                          <div className="entry-meta">
                            {task.dueDate ? (
                              <span className={isOverdue ? 'text-negative' : ''}>
                                {task.dueDate === today ? 'Сегодня' : task.dueDate}
                                {task.dueTime ? ` в ${task.dueTime}` : ''}
                              </span>
                            ) : (
                              'Без срока'
                            )}
                            {' · '}
                            {PRIORITY_META[task.priority].label} приоритет
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label="Удалить задачу"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {completedTasks.length > 0 && (
            <div className="surface-card">
              <div className="card-row-header">
                <div>
                  <h3 className="card-title">Выполненные ({completedTasks.length})</h3>
                  <p className="card-sub">История завершённых дел</p>
                </div>
                <button
                  type="button"
                  className="ghost-btn-sm"
                  onClick={() => setShowCompleted(!showCompleted)}
                >
                  {showCompleted ? 'Скрыть' : 'Показать'}
                </button>
              </div>

              {showCompleted && (
                <div className="entry-list">
                  {completedTasks.map((task) => (
                    <div key={task.id} className="entry-row">
                      <button
                        type="button"
                        className="check-row-btn"
                        onClick={() => toggleTask(task)}
                      >
                        <CheckCircle2 size={20} className="text-accent" />
                        <div className="entry-info">
                          <div className="entry-title completed-strike">{task.title}</div>
                          {task.dueDate && <div className="entry-meta">{task.dueDate}</div>}
                        </div>
                      </button>
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => onDeleteTask(task.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ВКЛАДКА: КАЛЕНДАРЬ */}
      {subTab === 'calendar' && (
        <>
          <div className="surface-card">
            <div className="date-switcher" style={{ marginBottom: 12 }}>
              <button type="button" className="icon-btn" onClick={() => shiftCalendarMonth(-1)}>
                <ChevronLeft size={20} />
              </button>
              <span className="date-label" style={{ textTransform: 'capitalize' }}>
                {monthTitle}
              </span>
              <button type="button" className="icon-btn" onClick={() => shiftCalendarMonth(1)}>
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="cal-weekdays">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>

            <div className="cal-grid">
              {calendarCells.map((cellDate, idx) => {
                if (!cellDate) return <div key={`empty_${idx}`} className="cal-cell empty" />;
                const dayNum = Number(cellDate.slice(8, 10));
                const dayTasks = tasksByDate[cellDate] || [];
                const isSelected = cellDate === selectedCalDate;
                const isToday = cellDate === today;

                return (
                  <button
                    key={cellDate}
                    type="button"
                    className={`cal-cell ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                    onClick={() => setSelectedCalDate(cellDate)}
                  >
                    <span>{dayNum}</span>
                    {dayTasks.length > 0 && <span className="cal-dot" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="surface-card">
            <div className="card-row-header">
              <div>
                <h3 className="card-title">События на {selectedCalDate}</h3>
                <p className="card-sub">Запланировано: {selectedDayTasks.length}</p>
              </div>
              <button
                type="button"
                className="add-circle-btn"
                onClick={() => openNewTask(selectedCalDate)}
              >
                <Plus size={18} />
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <p className="empty-hint">На этот день ничего не запланировано.</p>
            ) : (
              <div className="entry-list">
                {selectedDayTasks.map((task) => (
                  <div key={task.id} className="entry-row">
                    <button
                      type="button"
                      className="check-row-btn"
                      onClick={() => toggleTask(task)}
                    >
                      {task.completed ? (
                        <CheckCircle2 size={20} className="text-accent" />
                      ) : (
                        <Circle size={20} style={{ color: PRIORITY_META[task.priority].color }} />
                      )}
                      <div className="entry-info">
                        <div className={`entry-title ${task.completed ? 'completed-strike' : ''}`}>
                          {task.title}
                        </div>
                        <div className="entry-meta">
                          {task.dueTime ? `Время: ${task.dueTime} · ` : ''}
                          {PRIORITY_META[task.priority].label} приоритет
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      className="delete-icon-btn"
                      onClick={() => onDeleteTask(task.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* ВКЛАДКА: ЗАМЕТКИ И ИДЕИ */}
      {subTab === 'notes' && (
        <div className="surface-card">
          <div className="card-row-header">
            <div>
              <h3 className="card-title">Заметки и идеи</h3>
              <p className="card-sub">Мысли, списки и быстрые записи</p>
            </div>
            <button type="button" className="add-circle-btn" onClick={() => openNoteEditor()}>
              <Plus size={18} />
            </button>
          </div>

          {sortedNotes.length === 0 ? (
            <p className="empty-hint">Создайте первую заметку или запишите идею.</p>
          ) : (
            <div className="notes-grid">
              {sortedNotes.map((note) => (
                <div key={note.id} className="note-card">
                  <div className="note-card-top">
                    <span className="badge-neutral">{note.tag || 'Заметка'}</span>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => openNoteEditor(note)}
                        aria-label="Редактировать"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label="Удалить"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <h4 className="note-title">{note.title}</h4>
                  {note.content && <p className="note-body">{note.content}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Модальное окно новой задачи / события */}
      {taskModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <div className="modal-title-row">
                <CheckSquare size={19} className="text-accent" />
                <h3>Новая задача</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setTaskModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="portion-editor">
              <div>
                <label className="field-label">Что нужно сделать *</label>
                <input
                  type="text"
                  required
                  placeholder="Например: Оплатить счета, купить подарки..."
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="text-input"
                />
              </div>

              <div className="grid-2-inputs">
                <div>
                  <label className="field-label">
                    <CalendarIcon size={13} /> Дата
                  </label>
                  <input
                    type="date"
                    value={taskDate}
                    onChange={(e) => setTaskDate(e.target.value)}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">
                    <Clock size={13} /> Время (необяз.)
                  </label>
                  <input
                    type="time"
                    value={taskTime}
                    onChange={(e) => setTaskTime(e.target.value)}
                    className="text-input"
                  />
                </div>
              </div>

              <div>
                <label className="field-label">
                  <Flag size={13} /> Приоритет
                </label>
                <div className="chips-wrap">
                  {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`chip-select ${taskPriority === p ? 'active' : ''}`}
                      onClick={() => setTaskPriority(p)}
                    >
                      {PRIORITY_META[p].label}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="primary-btn-full">
                Добавить задачу
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Модальное окно заметки */}
      {noteModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <div className="modal-title-row">
                <FileText size={19} className="text-accent" />
                <h3>{editingNote ? 'Редактировать заметку' : 'Новая заметка'}</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setNoteModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveNote} className="portion-editor">
              <div className="chips-wrap">
                {['Идея', 'Заметка', 'Список', 'Мысли'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`chip-select ${noteTag === t ? 'active' : ''}`}
                    onClick={() => setNoteTag(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                placeholder="Заголовок *"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="text-input"
              />

              <textarea
                rows={5}
                placeholder="Текст заметки или идеи..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                className="text-input"
                style={{ resize: 'vertical', fontFamily: 'inherit' }}
              />

              <button type="submit" className="primary-btn-full">
                Сохранить заметку
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
