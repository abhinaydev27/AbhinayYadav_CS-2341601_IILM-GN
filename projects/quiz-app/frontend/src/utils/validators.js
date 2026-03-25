export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email) || 'Please enter a valid email address';
};

export const validatePassword = (password) => {
  if (!password || password.length < 8) return 'Password must be at least 8 characters';
  return true;
};

export const validateUsername = (username) => {
  if (!username || username.length < 3) return 'Username must be at least 3 characters';
  if (!/^[a-zA-Z0-9_]+$/.test(username)) return 'Username can only contain letters, numbers, and underscores';
  return true;
};

export const getPasswordStrength = (password) => {
  if (!password) return { strength: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { strength: score, label: 'Weak', color: 'bg-rose-500' };
  if (score <= 3) return { strength: score, label: 'Medium', color: 'bg-amber-500' };
  return { strength: score, label: 'Strong', color: 'bg-emerald-500' };
};
