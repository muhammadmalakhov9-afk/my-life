import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Users,
  CalendarHeart,
  Image as ImageIcon,
  ShoppingCart,
  CheckCircle2,
  Circle,
  Cake,
  X,
  Camera,
} from 'lucide-react';
import {
  FamilyEvent,
  FamilyMember,
  FamilyMemory,
  ShoppingItem,
} from './types';
import { getTodayISO } from './db';

interface FamilyViewProps {
  members: FamilyMember[];
  events: FamilyEvent[];
  memories: FamilyMemory[];
  shoppingList: ShoppingItem[];
  onSaveMember: (member: FamilyMember) => Promise<void>;
  onDeleteMember: (id: string) => Promise<void>;
  onSaveEvent: (event: FamilyEvent) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onSaveMemory: (memory: FamilyMemory) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
  onSaveShoppingItem: (item: ShoppingItem) => Promise<void>;
  onDeleteShoppingItem: (id: string) => Promise<void>;
}

/**
 * Сжимает выбранное фото на стороне клиента, чтобы база IndexedDB работала быстро
 */
function compressImageToDataUrl(file: File, maxWidth = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Ошибка загрузки изображения'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Ошибка чтения файла'));
    reader.readAsDataURL(file);
  });
}

function getNextBirthdayInfo(birthDateISO: string, todayISO: string): {
  nextDate: string;
  daysLeft: number;
  turningAge: number;
} {
  const [by, bm, bd] = birthDateISO.split('-').map(Number);
  const [ty, tm, td] = todayISO.split('-').map(Number);

  const todayDate = new Date(ty, tm - 1, td);
  let targetYear = ty;
  let nextBday = new Date(targetYear, bm - 1, bd);

  if (nextBday.getTime() < todayDate.getTime()) {
    targetYear += 1;
    nextBday = new Date(targetYear, bm - 1, bd);
  }

  const diffMs = nextBday.getTime() - todayDate.getTime();
  const daysLeft = Math.round(diffMs / 86400000);
  const turningAge = targetYear - by;
  const nextDate = `${targetYear}-${String(bm).padStart(2, '0')}-${String(bd).padStart(2, '0')}`;

  return { nextDate, daysLeft, turningAge };
}

export const FamilyView: React.FC<FamilyViewProps> = ({
  members,
  events,
  memories,
  shoppingList,
  onSaveMember,
  onDeleteMember,
  onSaveEvent,
  onDeleteEvent,
  onSaveMemory,
  onDeleteMemory,
  onSaveShoppingItem,
  onDeleteShoppingItem,
}) => {
  const today = getTodayISO();
  const [subTab, setSubTab] = useState<'overview' | 'memories' | 'shopping'>('overview');

  // Модалка члена семьи
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [mName, setMName] = useState('');
  const [mRole, setMRole] = useState('Семья');
  const [mBirthDate, setMBirthDate] = useState('');
  const [mNotes, setMNotes] = useState('');

  // Модалка семейного события
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState(today);
  const [evTime, setEvTime] = useState('');
  const [evMemberId, setEvMemberId] = useState('');
  const [evYearly, setEvYearly] = useState(false);

  // Модалка воспоминания
  const [memoryModalOpen, setMemoryModalOpen] = useState(false);
  const [memTitle, setMemTitle] = useState('');
  const [memCaption, setMemCaption] = useState('');
  const [memDate, setMemDate] = useState(today);
  const [memPhoto, setMemPhoto] = useState<string | undefined>(undefined);
  const [photoLoading, setPhotoLoading] = useState(false);

  // Список покупок
  const [shopTitle, setShopTitle] = useState('');
  const [shopQty, setShopQty] = useState('');

  // Объединяем пользовательские события и ближайшие дни рождения членов семьи
  const upcomingBirthdays = useMemo(() => {
    return members
      .filter((m) => Boolean(m.birthDate))
      .map((m) => {
        const info = getNextBirthdayInfo(m.birthDate!, today);
        return {
          member: m,
          ...info,
        };
      })
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [members, today]);

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => a.date.localeCompare(b.date));
  }, [events]);

  const sortedMemories = useMemo(() => {
    return [...memories].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [memories]);

  const sortedShopping = useMemo(() => {
    return [...shoppingList].sort((a, b) => Number(a.bought) - Number(b.bought));
  }, [shoppingList]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim()) return;
    await onSaveMember({
      id: `fam_${Date.now()}`,
      name: mName.trim(),
      role: mRole.trim() || 'Член семьи',
      birthDate: mBirthDate || undefined,
      notes: mNotes.trim() || undefined,
    });
    setMName('');
    setMRole('Семья');
    setMBirthDate('');
    setMNotes('');
    setMemberModalOpen(false);
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    await onSaveEvent({
      id: `fev_${Date.now()}`,
      title: evTitle.trim(),
      date: evDate,
      time: evTime || undefined,
      memberId: evMemberId || undefined,
      isRecurringYearly: evYearly,
      reminder: true,
    });
    setEvTitle('');
    setEvDate(today);
    setEvTime('');
    setEvMemberId('');
    setEvYearly(false);
    setEventModalOpen(false);
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoLoading(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      setMemPhoto(compressed);
    } catch {
      // Игнорируем ошибку чтения
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memTitle.trim() && !memPhoto) return;
    await onSaveMemory({
      id: `mem_${Date.now()}`,
      title: memTitle.trim() || 'Семейный момент',
      caption: memCaption.trim(),
      date: memDate,
      photoDataUrl: memPhoto,
      createdAt: new Date().toISOString(),
    });
    setMemTitle('');
    setMemCaption('');
    setMemDate(today);
    setMemPhoto(undefined);
    setMemoryModalOpen(false);
  };

  const handleAddShoppingItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopTitle.trim()) return;
    await onSaveShoppingItem({
      id: `shop_${Date.now()}`,
      title: shopTitle.trim(),
      quantity: shopQty.trim() || undefined,
      bought: false,
    });
    setShopTitle('');
    setShopQty('');
  };

  const toggleShoppingItem = async (item: ShoppingItem) => {
    await onSaveShoppingItem({
      ...item,
      bought: !item.bought,
    });
  };

  const clearBoughtItems = async () => {
    const bought = shoppingList.filter((i) => i.bought);
    for (const item of bought) {
      await onDeleteShoppingItem(item.id);
    }
  };

  return (
    <div className="section-stack">
      <div className="segmented-control">
        <button
          type="button"
          className={subTab === 'overview' ? 'active' : ''}
          onClick={() => setSubTab('overview')}
        >
          Семья и даты
        </button>
        <button
          type="button"
          className={subTab === 'memories' ? 'active' : ''}
          onClick={() => setSubTab('memories')}
        >
          Альбом ({memories.length})
        </button>
        <button
          type="button"
          className={subTab === 'shopping' ? 'active' : ''}
          onClick={() => setSubTab('shopping')}
        >
          Покупки ({shoppingList.filter((i) => !i.bought).length})
        </button>
      </div>

      {/* ВКЛАДКА 1: ЧЛЕНЫ СЕМЬИ И СОБЫТИЯ */}
      {subTab === 'overview' && (
        <>
          <div className="surface-card">
            <div className="card-row-header">
              <div>
                <h3 className="card-title">Члены семьи</h3>
                <p className="card-sub">
                  {members.length === 0 ? 'Добавьте близких и даты рождения' : `Профилей: ${members.length}`}
                </p>
              </div>
              <button
                type="button"
                className="add-circle-btn"
                onClick={() => setMemberModalOpen(true)}
              >
                <Plus size={18} />
              </button>
            </div>

            {members.length === 0 ? (
              <p className="empty-hint">
                Добавьте членов семьи, чтобы автоматически отслеживать дни рождения и важные даты.
              </p>
            ) : (
              <div className="entry-list">
                {members.map((member) => {
                  const bdayInfo = member.birthDate
                    ? getNextBirthdayInfo(member.birthDate, today)
                    : null;
                  return (
                    <div key={member.id} className="entry-row">
                      <div className="entry-info">
                        <div className="entry-title">
                          {member.name} <span className="badge-neutral">{member.role}</span>
                        </div>
                        <div className="entry-meta">
                          {member.birthDate ? `Дата рождения: ${member.birthDate}` : 'Дата рождения не указана'}
                          {bdayInfo
                            ? bdayInfo.daysLeft === 0
                              ? ` · Сегодня день рождения (${bdayInfo.turningAge})!`
                              : ` · Через ${bdayInfo.daysLeft} дн. исполнится ${bdayInfo.turningAge}`
                            : ''}
                          {member.notes ? ` · ${member.notes}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => onDeleteMember(member.id)}
                        aria-label="Удалить профиль"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Семейный календарь и важные даты */}
          <div className="surface-card">
            <div className="card-row-header">
              <div>
                <h3 className="card-title">Семейный календарь</h3>
                <p className="card-sub">Важные даты, праздники и события</p>
              </div>
              <button
                type="button"
                className="add-circle-btn"
                onClick={() => setEventModalOpen(true)}
              >
                <Plus size={18} />
              </button>
            </div>

            {upcomingBirthdays.length > 0 && (
              <div className="entry-list" style={{ marginBottom: 10 }}>
                {upcomingBirthdays.slice(0, 3).map((b) => (
                  <div key={`bday_${b.member.id}`} className="entry-row">
                    <div className="tx-left">
                      <Cake size={18} className="text-accent" />
                      <div className="entry-info">
                        <div className="entry-title">День рождения: {b.member.name}</div>
                        <div className="entry-meta">
                          {b.nextDate} · {b.daysLeft === 0 ? 'Сегодня!' : `осталось ${b.daysLeft} дн.`}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sortedEvents.length === 0 && upcomingBirthdays.length === 0 ? (
              <p className="empty-hint">Добавьте годовщину, семейный ужин или важное событие.</p>
            ) : (
              <div className="entry-list">
                {sortedEvents.map((ev) => {
                  const linkedMember = members.find((m) => m.id === ev.memberId);
                  return (
                    <div key={ev.id} className="entry-row">
                      <div className="entry-info">
                        <div className="entry-title">{ev.title}</div>
                        <div className="entry-meta">
                          {ev.date}
                          {ev.time ? ` в ${ev.time}` : ''}
                          {linkedMember ? ` · ${linkedMember.name}` : ''}
                          {ev.isRecurringYearly ? ' · Ежегодно' : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => onDeleteEvent(ev.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* ВКЛАДКА 2: СЕМЕЙНЫЕ ВОСПОМИНАНИЯ И ФОТО */}
      {subTab === 'memories' && (
        <div className="surface-card">
          <div className="card-row-header">
            <div>
              <h3 className="card-title">Семейные воспоминания</h3>
              <p className="card-sub">Фотографии и тёплые моменты</p>
            </div>
            <button
              type="button"
              className="add-circle-btn"
              onClick={() => setMemoryModalOpen(true)}
            >
              <Plus size={18} />
            </button>
          </div>

          {sortedMemories.length === 0 ? (
            <p className="empty-hint">Сохраните первое фото с подписью и датой.</p>
          ) : (
            <div className="memories-list">
              {sortedMemories.map((mem) => (
                <div key={mem.id} className="memory-card">
                  {mem.photoDataUrl && (
                    <img
                      src={mem.photoDataUrl}
                      alt={mem.title}
                      className="memory-photo"
                    />
                  )}
                  <div className="memory-body">
                    <div className="card-row-header">
                      <div>
                        <h4 className="note-title">{mem.title}</h4>
                        <span className="entry-meta">{mem.date}</span>
                      </div>
                      <button
                        type="button"
                        className="delete-icon-btn"
                        onClick={() => onDeleteMemory(mem.id)}
                        aria-label="Удалить воспоминание"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    {mem.caption && <p className="note-body">{mem.caption}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ВКЛАДКА 3: ОБЩИЙ СПИСОК ПОКУПОК */}
      {subTab === 'shopping' && (
        <div className="surface-card">
          <div className="card-row-header">
            <div>
              <h3 className="card-title">Список покупок</h3>
              <p className="card-sub">
                Осталось купить: {shoppingList.filter((i) => !i.bought).length}
              </p>
            </div>
            {shoppingList.some((i) => i.bought) && (
              <button type="button" className="ghost-btn-sm" onClick={clearBoughtItems}>
                Очистить купленное
              </button>
            )}
          </div>

          <form onSubmit={handleAddShoppingItem} className="shopping-add-form">
            <input
              type="text"
              placeholder="Что купить..."
              value={shopTitle}
              onChange={(e) => setShopTitle(e.target.value)}
              className="text-input"
            />
            <input
              type="text"
              placeholder="Кол-во"
              value={shopQty}
              onChange={(e) => setShopQty(e.target.value)}
              className="text-input shop-qty-input"
            />
            <button type="submit" className="primary-btn">
              <Plus size={18} />
            </button>
          </form>

          {sortedShopping.length === 0 ? (
            <p className="empty-hint">Список покупок пуст.</p>
          ) : (
            <div className="entry-list">
              {sortedShopping.map((item) => (
                <div key={item.id} className="entry-row">
                  <button
                    type="button"
                    className="check-row-btn"
                    onClick={() => toggleShoppingItem(item)}
                  >
                    {item.bought ? (
                      <CheckCircle2 size={20} className="text-accent" />
                    ) : (
                      <Circle size={20} className="text-muted" />
                    )}
                    <div className="entry-info">
                      <div className={`entry-title ${item.bought ? 'completed-strike' : ''}`}>
                        {item.title}
                      </div>
                      {item.quantity && <div className="entry-meta">{item.quantity}</div>}
                    </div>
                  </button>
                  <button
                    type="button"
                    className="delete-icon-btn"
                    onClick={() => onDeleteShoppingItem(item.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* МОДАЛКА: ДОБАВИТЬ ЧЛЕНА СЕМЬИ */}
      {memberModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <div className="modal-title-row">
                <Users size={19} className="text-accent" />
                <h3>Новый член семьи</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setMemberModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddMember} className="portion-editor">
              <input
                type="text"
                required
                placeholder="Имя *"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                className="text-input"
              />
              <div>
                <label className="field-label">Кто это в семье</label>
                <div className="chips-wrap">
                  {['Супруга', 'Супруг', 'Сын', 'Дочь', 'Мама', 'Папа', 'Брат/Сестра'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`chip-select ${mRole === r ? 'active' : ''}`}
                      onClick={() => setMRole(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="field-label">Дата рождения</label>
                <input
                  type="date"
                  value={mBirthDate}
                  onChange={(e) => setMBirthDate(e.target.value)}
                  className="text-input"
                />
              </div>
              <input
                type="text"
                placeholder="Заметка (размер одежды, интересы...)"
                value={mNotes}
                onChange={(e) => setMNotes(e.target.value)}
                className="text-input"
              />
              <button type="submit" className="primary-btn-full">
                Сохранить профиль
              </button>
            </form>
          </div>
        </div>
      )}

      {/* МОДАЛКА: ДОБАВИТЬ СОБЫТИЕ */}
      {eventModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <div className="modal-title-row">
                <CalendarHeart size={19} className="text-accent" />
                <h3>Семейное событие</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setEventModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddEvent} className="portion-editor">
              <input
                type="text"
                required
                placeholder="Название события *"
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                className="text-input"
              />
              <div className="grid-2-inputs">
                <div>
                  <label className="field-label">Дата *</label>
                  <input
                    type="date"
                    required
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    className="text-input"
                  />
                </div>
                <div>
                  <label className="field-label">Время</label>
                  <input
                    type="time"
                    value={evTime}
                    onChange={(e) => setEvTime(e.target.value)}
                    className="text-input"
                  />
                </div>
              </div>
              {members.length > 0 && (
                <div>
                  <label className="field-label">Связать с членом семьи</label>
                  <select
                    value={evMemberId}
                    onChange={(e) => setEvMemberId(e.target.value)}
                    className="text-input"
                  >
                    <option value="">Общее семейное событие</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.role})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={evYearly}
                  onChange={(e) => setEvYearly(e.target.checked)}
                />
                <span>Повторять ежегодно (годовщина / праздник)</span>
              </label>
              <button type="submit" className="primary-btn-full">
                Добавить в календарь
              </button>
            </form>
          </div>
        </div>
      )}

      {/* МОДАЛКА: ДОБАВИТЬ ВОСПОМИНАНИЕ */}
      {memoryModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <div className="modal-header">
              <div className="modal-title-row">
                <ImageIcon size={19} className="text-accent" />
                <h3>Новое воспоминание</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setMemoryModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddMemory} className="portion-editor">
              <label className="photo-upload-box">
                <Camera size={22} className="text-accent" />
                <span>
                  {photoLoading
                    ? 'Сжимаем фото...'
                    : memPhoto
                    ? 'Фото выбрано (нажмите, чтобы заменить)'
                    : 'Выбрать фото с телефона'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  style={{ display: 'none' }}
                />
              </label>

              {memPhoto && (
                <img src={memPhoto} alt="Предпросмотр" className="memory-preview-img" />
              )}

              <input
                type="text"
                required
                placeholder="Заголовок события *"
                value={memTitle}
                onChange={(e) => setMemTitle(e.target.value)}
                className="text-input"
              />

              <input
                type="date"
                required
                value={memDate}
                onChange={(e) => setMemDate(e.target.value)}
                className="text-input"
              />

              <textarea
                rows={3}
                placeholder="Подпись или история этого дня..."
                value={memCaption}
                onChange={(e) => setMemCaption(e.target.value)}
                className="text-input"
                style={{ resize: 'vertical', fontFamily: 'inherit' }}
              />

              <button type="submit" className="primary-btn-full" disabled={photoLoading}>
                Сохранить в альбом
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
