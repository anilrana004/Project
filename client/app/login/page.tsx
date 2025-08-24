'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { LogIn, Eye, EyeOff, Shield, User, Lock, RefreshCw } from 'lucide-react';

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      await login(data.email, data.password);
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Logo Section with Photo Specifications */}
        <div className="text-center">
          {/* Main Logo Container - Responsive sizing */}
          <div className="mx-auto h-20 w-20 sm:h-24 sm:w-24 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg">
            {/* Logo Icon - Optimized for different screen sizes */}
            <Shield className="h-10 w-10 sm:h-12 sm:w-12 text-white" />
          </div>
          
          {/* Company/App Name */}
          <h1 className="mt-6 text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Admin Dashboard
          </h1>
          
          {/* Welcome Message */}
          <h2 className="mt-2 text-xl sm:text-2xl font-semibold text-gray-700">
            Welcome Back
          </h2>
          
          {/* Subtitle */}
          <p className="mt-2 text-sm sm:text-base text-gray-600 max-w-xs mx-auto">
            Sign in to your secure admin account
          </p>
        </div>

        {/* Login Form Card */}
        <div className="card backdrop-blur-sm bg-white/90 border border-white/20 shadow-xl">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Email Field with Icon */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <span>Email Address</span>
                </div>
              </label>
              <input
                id="email"
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
                className={`input-field mt-1 pl-10 ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Enter your email address"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></span>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field with Icon */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <Lock className="h-4 w-4 text-gray-500" />
                  <span>Password</span>
                </div>
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  className={`input-field pl-10 pr-12 ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Enter your password"
                />
                
                {/* Password Toggle Button */}
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center hover:text-gray-600 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></span>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full flex justify-center items-center py-3 text-base font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Signing In...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <LogIn className="h-5 w-5" />
                    <span>Sign In</span>
                  </div>
                )}
              </button>
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">or</span>
              </div>
            </div>

            {/* Create New User Button */}
            <div>
              <button
                type="button"
                onClick={() => router.push('/signup')}
                className="btn-secondary w-full flex justify-center items-center py-3 text-base font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 border-2 border-gray-300 hover:border-gray-400"
              >
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Create New User</span>
                </div>
              </button>
            </div>
          </form>

                     {/* Demo Credentials */}
           <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
             <p className="text-sm text-blue-800 text-center font-medium">
               Demo Credentials
             </p>
             <p className="text-xs text-blue-600 text-center mt-1">
               Email: admin@example.com | Password: admin123
             </p>
           </div>

           {/* Debug: Show All Users */}
           <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
             <p className="text-sm text-gray-800 text-center font-medium mb-2">
               All Registered Users
             </p>
             <UserList />
           </div>

          {/* Additional Links */}
          <div className="mt-6 text-center space-y-2">
            <p className="text-xs text-gray-500">
              By signing in, you agree to our terms and privacy policy
            </p>
            <p className="text-xs text-gray-500">
              Don&apos;t have an account?{' '}
              <button
                onClick={() => router.push('/signup')}
                className="text-blue-600 hover:text-blue-800 underline font-medium"
              >
                Create one here
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-gray-400">
            © 2024 Admin Dashboard. All rights reserved.
          </p>
                 </div>
       </div>
     </div>
   );
}

// UserList component to show all registered users
function UserList() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/users');
      const data = await response.json();
      if (data.users) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch users on component mount
  React.useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-600">
          Total Users: {users.length}
        </span>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
          title="Refresh users list"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      
      {users.length > 0 ? (
        <div className="space-y-1 max-h-32 overflow-y-auto">
          {users.map((user, index) => (
            <div key={user.id || index} className="text-xs text-gray-600 bg-white p-2 rounded border">
              <div className="flex justify-between items-center">
                <span className="font-medium">{user.email}</span>
                <span className="text-xs px-2 py-1 bg-gray-200 rounded-full">
                  {user.type || user.role}
                </span>
              </div>
              {user.fullName && (
                <div className="text-gray-500 mt-1">{user.fullName}</div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-xs text-gray-500 text-center py-2">
          No users found
        </div>
      )}
    </div>
  );
}
