import React, { createContext, useState, useCallback, useEffect, useRef } from 'react';

export const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const timersRef = useRef(new Map());

  const dismissNotification = useCallback((id) => {
    const activeTimer = timersRef.current.get(id);
    if (activeTimer) {
      clearTimeout(activeTimer);
      timersRef.current.delete(id);
    }
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const showNotification = useCallback(
    ({ title, message, type = 'success', duration = 2500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newNotification = {
        id,
        title,
        message,
        type,
        duration,
      };

      setNotifications((prev) => {
        const next = [...prev, newNotification];
        // Clean up timers for any evicted oldest toast beyond max 3 visible
        if (prev.length >= 3) {
          const evicted = prev.slice(0, prev.length - 2);
          evicted.forEach((old) => {
            const t = timersRef.current.get(old.id);
            if (t) {
              clearTimeout(t);
              timersRef.current.delete(old.id);
            }
          });
        }
        return next.slice(-3);
      });

      if (duration > 0) {
        const timerId = setTimeout(() => {
          timersRef.current.delete(id);
          dismissNotification(id);
        }, duration);
        timersRef.current.set(id, timerId);
      }

      return id;
    },
    [dismissNotification]
  );

  // Clear all pending timers on unmount to prevent state updates after unmount
  useEffect(() => {
    const timersMap = timersRef.current;
    return () => {
      timersMap.forEach((timerId) => clearTimeout(timerId));
      timersMap.clear();
      setNotifications([]);
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        showNotification,
        dismissNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
