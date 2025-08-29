import React, { useState, useEffect } from 'react';
import { remindersService } from '../../services/firebaseService';
import { NotificationPermission } from '../../components/NotificationPermission/NotificationPermission';
import styles from './Reminders.module.css';

export const Reminders = ({ currentUser }) => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, completed, today
  const [repeatFilter, setRepeatFilter] = useState('all'); // all, none, daily, weekly, monthly
  const [showForm, setShowForm] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState('default');
  
  const [newReminder, setNewReminder] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    type: 'feeding',
    repeat: 'none', // none, daily, weekly, monthly
    priority: 'medium', // low, medium, high
    petName: '',
    enabled: true
  });

  useEffect(() => {
    if (currentUser) {
      loadReminders();
      checkNotificationPermission();
    }
  }, [currentUser]);

  const checkNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }
  };

  const loadReminders = async () => {
    try {
      setLoading(true);
      const userReminders = await remindersService.getUserReminders(currentUser.uid);
      setReminders(userReminders);
    } catch (error) {
      console.error('Ошибка при загрузке напоминаний:', error);
    } finally {
      setLoading(false);
    }
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newReminder.title.trim() || !newReminder.date) return;

    try {
      const reminderData = {
        ...newReminder,
        userId: currentUser.uid,
        completed: false,
        createdAt: new Date(),
        nextReminder: new Date(`${newReminder.date}T${newReminder.time || '09:00'}`)
      };

      const reminderId = await remindersService.createReminder(reminderData);
      
      // Планируем уведомление
      await remindersService.scheduleNotification({ ...reminderData, id: reminderId });
      
      // Очищаем форму
      setNewReminder({
        title: '',
        description: '',
        date: '',
        time: '',
        type: 'feeding',
        repeat: 'none',
        priority: 'medium',
        petName: '',
        enabled: true
      });
      
      setShowForm(false);
      await loadReminders();
    } catch (error) {
      console.error('Ошибка при создании напоминания:', error);
    }
  };

  const handleDelete = async (reminderId) => {
    try {
      await remindersService.deleteReminder(reminderId);
      await loadReminders();
    } catch (error) {
      console.error('Ошибка при удалении напоминания:', error);
    }
  };

  const handleToggleComplete = async (reminderId, completed) => {
    try {
      const reminder = reminders.find(r => r.id === reminderId);
      
      if (completed && reminder.repeat !== 'none') {
        // Для повторяющихся напоминаний создаем следующее
        const nextDate = calculateNextReminder(reminder);
        await remindersService.updateReminder(reminderId, { 
          completed: false,
          date: nextDate.toISOString().split('T')[0],
          nextReminder: nextDate
        });
        
        // Планируем новое уведомление
        await remindersService.scheduleNotification({ ...reminder, date: nextDate.toISOString().split('T')[0] });
      } else {
        await remindersService.updateReminder(reminderId, { completed: !completed });
      }
      
      await loadReminders();
    } catch (error) {
      console.error('Ошибка при обновлении напоминания:', error);
    }
  };

  const calculateNextReminder = (reminder) => {
    const currentDate = new Date(reminder.date);
    const nextDate = new Date(currentDate);
    
    switch (reminder.repeat) {
      case 'daily':
        nextDate.setDate(currentDate.getDate() + 1);
        break;
      case 'weekly':
        nextDate.setDate(currentDate.getDate() + 7);
        break;
      case 'monthly':
        nextDate.setMonth(currentDate.getMonth() + 1);
        break;
      default:
        return currentDate;
    }
    
    return nextDate;
  };

  const getTypeIcon = (type) => {
    const icons = {
      feeding: '🍽️',
      walking: '🐕',
      grooming: '🛁',
      vet: '🏥',
      vaccine: '💉',
      medicine: '💊',
      training: '🎾',
      other: '📝'
    };
    return icons[type] || '📝';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: '#4CAF50',
      medium: '#FF9800',
      high: '#F44336'
    };
    return colors[priority] || '#FF9800';
  };

  const getRepeatText = (repeat) => {
    const texts = {
      none: 'Без повтора',
      daily: 'Ежедневно',
      weekly: 'Еженедельно',
      monthly: 'Ежемесячно'
    };
    return texts[repeat] || 'Без повтора';
  };

  const filteredReminders = reminders.filter(reminder => {
    // Фильтр по статусу
    if (filter === 'active' && reminder.completed) return false;
    if (filter === 'completed' && !reminder.completed) return false;
    if (filter === 'today') {
      const today = new Date().toISOString().split('T')[0];
      if (reminder.date !== today) return false;
    }
    
    // Фильтр по повтору
    if (repeatFilter === 'none' && reminder.repeat !== 'none') return false;
    if (repeatFilter === 'daily' && reminder.repeat !== 'daily') return false;
    if (repeatFilter === 'weekly' && reminder.repeat !== 'weekly') return false;
    if (repeatFilter === 'monthly' && reminder.repeat !== 'monthly') return false;
    
    return true;
  });

  const today = new Date().toISOString().split('T')[0];
  const todayReminders = reminders.filter(r => r.date === today && !r.completed);

  if (loading) {
    return (
      <div className={styles.remindersPage}>
        <div className={styles.loading}>
          <div className={styles.loadingSpinner}></div>
          <p>Загрузка напоминаний...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.remindersPage}>
      <NotificationPermission onPermissionGranted={() => {
        setNotificationPermission('granted');
        console.log('Разрешение на уведомления получено!');
      }} />
      
      {/* Заголовок */}
      <div className={styles.header}>
        <h1>🔔 Напоминания</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className={styles.addButton}
        >
          {showForm ? '✕' : '➕ Добавить'}
        </button>
      </div>

      {/* Статистика */}
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statNumber}>{reminders.length}</div>
          <div className={styles.statLabel}>Всего</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statNumber}>{todayReminders.length}</div>
          <div className={styles.statLabel}>Сегодня</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statNumber}>
            {reminders.filter(r => !r.completed).length}
          </div>
          <div className={styles.statLabel}>Активные</div>
        </div>
      </div>

      {/* Фильтры */}
      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Статус:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">Все</option>
            <option value="active">Активные</option>
            <option value="completed">Выполненные</option>
            <option value="today">Сегодня</option>
          </select>
        </div>
        
        <div className={styles.filterGroup}>
          <label>Повтор:</label>
          <select value={repeatFilter} onChange={(e) => setRepeatFilter(e.target.value)}>
            <option value="all">Все</option>
            <option value="none">Без повтора</option>
            <option value="daily">Ежедневно</option>
            <option value="weekly">Еженедельно</option>
            <option value="monthly">Ежемесячно</option>
          </select>
        </div>
      </div>

      {/* Форма добавления */}
      {showForm && (
        <div className={styles.reminderForm}>
          <h2>Новое напоминание</h2>
          <form onSubmit={handleSubmit}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="title">Название *</label>
                <input
                  id="title"
                  type="text"
                  value={newReminder.title}
                  onChange={(e) => setNewReminder({...newReminder, title: e.target.value})}
                  placeholder="Например: Кормление кота"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="type">Тип</label>
                <select
                  id="type"
                  value={newReminder.type}
                  onChange={(e) => setNewReminder({...newReminder, type: e.target.value})}
                >
                  <option value="feeding">🍽️ Кормление</option>
                  <option value="walking">🐕 Прогулка</option>
                  <option value="grooming">🛁 Уход</option>
                  <option value="vet">🏥 Ветеринар</option>
                  <option value="vaccine">💉 Прививка</option>
                  <option value="medicine">💊 Лекарство</option>
                  <option value="training">🎾 Тренировка</option>
                  <option value="other">📝 Другое</option>
                </select>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="description">Описание</label>
              <textarea
                id="description"
                value={newReminder.description}
                onChange={(e) => setNewReminder({...newReminder, description: e.target.value})}
                placeholder="Дополнительная информация"
                rows="3"
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="petName">Питомец</label>
                <input
                  id="petName"
                  type="text"
                  value={newReminder.petName}
                  onChange={(e) => setNewReminder({...newReminder, petName: e.target.value})}
                  placeholder="Имя питомца"
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="priority">Приоритет</label>
                <select
                  id="priority"
                  value={newReminder.priority}
                  onChange={(e) => setNewReminder({...newReminder, priority: e.target.value})}
                >
                  <option value="low">🟢 Низкий</option>
                  <option value="medium">🟡 Средний</option>
                  <option value="high">🔴 Высокий</option>
                </select>
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="date">Дата *</label>
                <input
                  id="date"
                  type="date"
                  value={newReminder.date}
                  onChange={(e) => setNewReminder({...newReminder, date: e.target.value})}
                  min={today}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="time">Время</label>
                <input
                  id="time"
                  type="time"
                  value={newReminder.time}
                  onChange={(e) => setNewReminder({...newReminder, time: e.target.value})}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="repeat">Повтор</label>
                <select
                  id="repeat"
                  value={newReminder.repeat}
                  onChange={(e) => setNewReminder({...newReminder, repeat: e.target.value})}
                >
                  <option value="none">Без повтора</option>
                  <option value="daily">Ежедневно</option>
                  <option value="weekly">Еженедельно</option>
                  <option value="monthly">Ежемесячно</option>
                </select>
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="button" onClick={() => setShowForm(false)} className={styles.cancelButton}>
                Отмена
              </button>
              <button type="submit" className={styles.submitButton}>
                Создать напоминание
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Список напоминаний */}
      <div className={styles.remindersList}>
        <h2>Мои напоминания ({filteredReminders.length})</h2>
        
        {filteredReminders.length > 0 ? (
          <div className={styles.remindersGrid}>
            {filteredReminders.map((reminder) => (
              <div 
                key={reminder.id} 
                className={`${styles.reminderCard} ${reminder.completed ? styles.completed : ''}`}
                style={{ borderLeftColor: getPriorityColor(reminder.priority) }}
              >
                <div className={styles.reminderHeader}>
                  <div className={styles.reminderIcon}>
                    {getTypeIcon(reminder.type)}
                  </div>
                  
                  <div className={styles.reminderInfo}>
                    <h3 className={styles.reminderTitle}>{reminder.title}</h3>
                    {reminder.petName && (
                      <span className={styles.petName}>🐾 {reminder.petName}</span>
                    )}
                  </div>
                  
                  <div className={styles.reminderActions}>
                    <button
                      onClick={() => handleToggleComplete(reminder.id, reminder.completed)}
                      className={`${styles.completeButton} ${reminder.completed ? styles.completed : ''}`}
                      title={reminder.completed ? 'Отменить выполнение' : 'Отметить выполненным'}
                    >
                      {reminder.completed ? '✅' : '⭕'}
                    </button>
                    
                    <button
                      onClick={() => handleDelete(reminder.id)}
                      className={styles.deleteButton}
                      title="Удалить"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                {reminder.description && (
                  <p className={styles.reminderDescription}>{reminder.description}</p>
                )}
                
                <div className={styles.reminderMeta}>
                  <div className={styles.metaRow}>
                    <span className={styles.dateTime}>
                      📅 {new Date(reminder.date).toLocaleDateString('ru-RU')}
                      {reminder.time && ` в ${reminder.time}`}
                    </span>
                    <span className={styles.priority} style={{ color: getPriorityColor(reminder.priority) }}>
                      {reminder.priority === 'high' ? '🔴' : reminder.priority === 'medium' ? '🟡' : '🟢'}
                    </span>
                  </div>
                  
                  <div className={styles.metaRow}>
                    <span className={styles.repeat}>
                      🔄 {getRepeatText(reminder.repeat)}
                    </span>
                    <span className={styles.type}>
                      {getTypeIcon(reminder.type)} {reminder.type}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🔔</div>
            <h3>Напоминаний не найдено</h3>
            <p>Попробуйте изменить фильтры или добавьте новое напоминание</p>
          </div>
        )}
      </div>
    </div>
  );
};
