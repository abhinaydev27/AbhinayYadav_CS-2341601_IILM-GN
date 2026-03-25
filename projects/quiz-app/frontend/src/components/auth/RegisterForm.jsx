import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { validateEmail, validatePassword, validateUsername, getPasswordStrength } from '../../utils/validators';
import { useState } from 'react';

export default function RegisterForm({ onSubmit, isLoading }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const password = watch('password', '');
  const strength = getPasswordStrength(password);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Username</label>
        <input
          type="text"
          placeholder="coolquizzer42"
          className={`input-field ${errors.username ? 'border-rose-500' : ''}`}
          {...register('username', { required: 'Username is required', validate: validateUsername })}
        />
        {errors.username && <p className="mt-1 text-xs text-rose-400">{errors.username.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
        <input
          type="email"
          placeholder="you@example.com"
          className={`input-field ${errors.email ? 'border-rose-500' : ''}`}
          {...register('email', { required: 'Email is required', validate: validateEmail })}
        />
        {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="min. 8 characters"
            className={`input-field pr-12 ${errors.password ? 'border-rose-500' : ''}`}
            {...register('password', { required: 'Password is required', validate: validatePassword })}
          />
          <button
            type="button"
            onClick={() => setShowPassword(p => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
          >
            {showPassword ? '🙈' : '👁'}
          </button>
        </div>
        {/* Password strength bar */}
        {password && (
          <div className="mt-2 space-y-1">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className={`flex-1 h-1 rounded-full transition-all ${i <= strength.strength ? strength.color : 'bg-white/10'}`} />
              ))}
            </div>
            <p className={`text-xs ${strength.strength >= 4 ? 'text-emerald-400' : strength.strength >= 3 ? 'text-amber-400' : 'text-rose-400'}`}>
              {strength.label}
            </p>
          </div>
        )}
        {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Confirm Password</label>
        <input
          type="password"
          placeholder="••••••••"
          className={`input-field ${errors.confirmPassword ? 'border-rose-500' : ''}`}
          {...register('confirmPassword', {
            required: 'Please confirm your password',
            validate: (val) => val === password || 'Passwords do not match'
          })}
        />
        {errors.confirmPassword && <p className="mt-1 text-xs text-rose-400">{errors.confirmPassword.message}</p>}
      </div>

      <motion.button
        type="submit"
        disabled={isLoading}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Creating account...
          </>
        ) : 'Create Account'}
      </motion.button>
    </form>
  );
}
