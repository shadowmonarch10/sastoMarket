import React, { createContext, useCallback, useContext, useState } from 'react';

const UiContext = createContext(null);

export function UiProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3500);
  }, []);

  return (
    <UiContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-20 left-4 right-4 z-[60] flex flex-col gap-2 sm:bottom-5 sm:left-auto sm:w-96" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className={`rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${item.tone === 'error' ? 'bg-crimson' : 'bg-indigo'}`}>
            {item.message}
          </div>
        ))}
      </div>
    </UiContext.Provider>
  );
}

export function useUi() {
  return useContext(UiContext);
}
