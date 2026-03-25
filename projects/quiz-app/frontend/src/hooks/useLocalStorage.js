import { useState } from 'react';

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const set = (val) => {
    setValue(val);
    localStorage.setItem(key, JSON.stringify(val));
  };

  const remove = () => {
    setValue(null);
    localStorage.removeItem(key);
  };

  return [value, set, remove];
}
