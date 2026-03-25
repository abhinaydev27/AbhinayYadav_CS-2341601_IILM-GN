import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { validateEmail } from '../../utils/validators';

export default function LoginForm({ onSubmit, isLoading }) {
  const { register, handleSubmit, formState: { errors } } = useForm();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
        <input
          type="email"
          placeholder="you@example.com"
          className={`input-field ${errors.email ? 'border-rose-500 focus:border-rose-500' : ''}`}
          {...register('email', { required: 'Email is required', validate: validateEmail })}
        />
        {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
        <input
          type="password"
          placeholder="••••••••"
          className={`input-field ${errors.password ? 'border-rose-500 focus:border-rose-500' : ''}`}
          {...register('password', { required: 'Password is required' })}
        />
        {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" className="w-4 h-4 rounded accent-primary-500" {...register('rememberMe')} />
          <span className="text-sm text-gray-400">Remember me</span>
        </label>
        <button type="button" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">
          Forgot password?
        </button>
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
            Signing in...
          </>
        ) : 'Sign In'}
      </motion.button>
    </form>
  );
}
