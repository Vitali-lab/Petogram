import React, { useState, useEffect } from 'react';
import { remindersService } from '../../services/firebaseService';
import { auth } from '../../config/firebase';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import styles from './Reminders.module.css';

const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('all');
  const [repeatFilter, setRepeatFilter] = useState('all');
  const [notificationPermission, setNotificationPermission] = useState('default');
  
  const [newReminder, setNewReminder] = useState({
    title: '',
    description: '',
    date: '',
    time: '09:00',
    petName: '',
    priority: 'medium',
    repeat: 'none',
    enabled: true
  });

  useEffect(() => {
    loadReminders();
    checkNotificationPermission();
  }, []);

  const checkNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }
  };

  const loadReminders = async () => {
    if (!auth.currentUser) return;
    
    try {
      setLoading(true);
      console.log('Загружаем напоминания для пользователя:', auth.currentUser.uid);
      const userReminders = await remindersService.getUserReminders(auth.currentUser.uid);
      console.log('Загруженные напоминания:', userReminders);
      setReminders(userReminders);
    } catch (error) {
      console.error('Ошибка при загрузке напоминаний:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateNextReminder = (reminder) => {
    const currentDate = new Date(`${reminder.date}T${reminder.time || '09:00'}`);
    const now = new Date();
    
    switch (reminder.repeat) {
      case 'daily':
        currentDate.setDate(currentDate.getDate() + 1);
        break;
      case 'weekly':
        currentDate.setDate(currentDate.getDate() + 7);
        break;
      case 'monthly':
        currentDate.setMonth(currentDate.getMonth() + 1);
        break;
      default:
        return null;
    }
    
    return currentDate > now ? currentDate.toISOString().split('T')[0] : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      const reminderData = {
        ...newReminder,
        userId: auth.currentUser.uid,
        completed: false,
        nextReminder: calculateNextReminder(newReminder)
      };

      console.log('Создаем напоминание:', reminderData);
      const reminderId = await remindersService.createReminder(reminderData);
      console.log('Напоминание создано с ID:', reminderId);

      // Планируем уведомление
      if (newReminder.enabled && notificationPermission === 'granted') {
        await remindersService.scheduleNotification({ ...reminderData, id: reminderId });
      }

      // Сбрасываем форму
      setNewReminder({
        title: '',
        description: '',
        date: '',
        time: '09:00',
        petName: '',
        priority: 'medium',
        repeat: 'none',
        enabled: true
      });
      
      setShowForm(false);
      await loadReminders();
    } catch (error) {
      console.error('Ошибка при создании напоминания:', error);
      alert('Ошибка при создании напоминания: ' + error.message);
    }
  };

  const handleToggleComplete = async (reminder) => {
    try {
      if (reminder.repeat !== 'none' && !reminder.completed) {
        // Для повторяющихся напоминаний создаем новое
        const nextReminderDate = calculateNextReminder(reminder);
        if (nextReminderDate) {
          const nextReminder = {
            ...reminder,
            date: nextReminderDate,
            completed: false,
            nextReminder: calculateNextReminder({ ...reminder, date: nextReminderDate })
          };
          delete nextReminder.id;
          delete nextReminder.createdAt;
          delete nextReminder.updatedAt;
          
          await remindersService.createReminder(nextReminder);
          
          // Планируем следующее уведомление
          if (reminder.enabled && notificationPermission === 'granted') {
            await remindersService.scheduleNotification(nextReminder);
          }
        }
      }
      
      // Отмечаем текущее как выполненное
      await remindersService.updateReminder(reminder.id, {
        completed: !reminder.completed
      });
      
      await loadReminders();
    } catch (error) {
      console.error('Ошибка при обновлении напоминания:', error);
    }
  };

  const handleDelete = async (reminderId) => {
    if (!window.confirm('Удалить напоминание?')) return;
    
    try {
      await remindersService.deleteReminder(reminderId);
      await loadReminders();
    } catch (error) {
      console.error('Ошибка при удалении напоминания:', error);
    }
  };

  const filteredReminders = reminders.filter(reminder => {
    if (filter === 'completed' && !reminder.completed) return false;
    if (filter === 'active' && reminder.completed) return false;
    if (repeatFilter !== 'all' && reminder.repeat !== repeatFilter) return false;
    return true;
  });

  const stats = {
    total: reminders.length,
    active: reminders.filter(r => !r.completed).length,
    completed: reminders.filter(r => r.completed).length
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Загрузка напоминаний...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>⏰ Напоминания</h1>
        <button 
          className={styles.addButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Отмена' : '+ Добавить'}
        </button>
      </div>

      {notificationPermission !== 'granted' && (
        <div className={styles.permissionWarning}>
          <p>⚠️ Разрешите уведомления для получения напоминаний</p>
          <button onClick={checkNotificationPermission}>
            Разрешить уведомления
          </button>
        </div>
      )}

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statNumber}>{stats.total}</span>
          <span className={styles.statLabel}>Всего</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statNumber}>{stats.active}</span>
          <span className={styles.statLabel}>Активных</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statNumber}>{stats.completed}</span>
          <span className={styles.statLabel}>Выполнено</span>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Статус:</label>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">Все</option>
            <option value="active">Активные</option>
            <option value="completed">Выполненные</option>
          </select>
        </div>
        
        <div className={styles.filterGroup}>
          <label>Повтор:</label>
          <select 
            value={repeatFilter} 
            onChange={(e) => setRepeatFilter(e.target.value)}
          >
            <option value="all">Все</option>
            <option value="none">Без повтора</option>
            <option value="daily">Ежедневно</option>
            <option value="weekly">Еженедельно</option>
            <option value="monthly">Ежемесячно</option>
          </select>
        </div>
      </div>

      {showForm && (
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formRow}>
            <input
              type="text"
              placeholder="Название напоминания"
              value={newReminder.title}
              onChange={(e) => setNewReminder({...newReminder, title: e.target.value})}
              required
            />
          </div>
          
          <div className={styles.formRow}>
            <textarea
              placeholder="Описание (необязательно)"
              value={newReminder.description}
              onChange={(e) => setNewReminder({...newReminder, description: e.target.value})}
              rows={3}
            />
          </div>
          
          <div className={styles.formRow}>
            <input
              type="text"
              placeholder="Имя питомца (необязательно)"
              value={newReminder.petName}
              onChange={(e) => setNewReminder({...newReminder, petName: e.target.value})}
            />
          </div>
          
          <div className={styles.formRow}>
            <input
              type="date"
              value={newReminder.date}
              onChange={(e) => setNewReminder({...newReminder, date: e.target.value})}
              required
            />
            <input
              type="time"
              value={newReminder.time}
              onChange={(e) => setNewReminder({...newReminder, time: e.target.value})}
              required
            />
          </div>
          
          <div className={styles.formRow}>
            <select
              value={newReminder.priority}
              onChange={(e) => setNewReminder({...newReminder, priority: e.target.value})}
            >
              <option value="low">Низкий приоритет</option>
              <option value="medium">Средний приоритет</option>
              <option value="high">Высокий приоритет</option>
            </select>
            
            <select
              value={newReminder.repeat}
              onChange={(e) => setNewReminder({...newReminder, repeat: e.target.value})}
            >
              <option value="none">Без повтора</option>
              <option value="daily">Ежедневно</option>
              <option value="weekly">Еженедельно</option>
              <option value="monthly">Ежемесячно</option>
            </select>
          </div>
          
          <div className={styles.formActions}>
            <button type="submit" className={styles.saveButton}>
              💾 Сохранить
            </button>
          </div>
        </form>
      )}

      <div className={styles.remindersList}>
        {filteredReminders.length === 0 ? (
          <div className={styles.empty}>
            <p>📝 Напоминаний пока нет</p>
            <button onClick={() => setShowForm(true)}>
              Создать первое напоминание
            </button>
          </div>
        ) : (
          filteredReminders.map(reminder => (
            <div 
              key={reminder.id} 
              className={`${styles.reminderCard} ${reminder.completed ? styles.completed : ''}`}
            >
              <div className={styles.reminderHeader}>
                <div className={styles.reminderTitle}>
                  <span className={styles.priorityIcon}>
                    {reminder.priority === 'high' ? '🔴' : 
                     reminder.priority === 'medium' ? '🟡' : '🟢'}
                  </span>
                  {reminder.title}
                  {reminder.repeat !== 'none' && (
                    <span className={styles.repeatIcon}>🔄</span>
                  )}
                </div>
                <div className={styles.reminderActions}>
                  <button
                    onClick={() => handleToggleComplete(reminder)}
                    className={styles.completeButton}
                    title={reminder.completed ? 'Отметить как активное' : 'Отметить как выполненное'}
                  >
                    {reminder.completed ? '↶' : '✓'}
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
              
              <div className={styles.reminderDetails}>
                {reminder.description && (
                  <p className={styles.description}>{reminder.description}</p>
                )}
                {reminder.petName && (
                  <p className={styles.petName}>🐾 {reminder.petName}</p>
                )}
                <div className={styles.reminderMeta}>
                  <span>📅 {format(new Date(reminder.date), 'dd MMMM yyyy', { locale: ru })}</span>
                  <span>⏰ {reminder.time}</span>
                  {reminder.repeat !== 'none' && (
                    <span>🔄 {
                      reminder.repeat === 'daily' ? 'Ежедневно' :
                      reminder.repeat === 'weekly' ? 'Еженедельно' :
                      reminder.repeat === 'monthly' ? 'Ежемесячно' : reminder.repeat
                    }</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Reminders;
