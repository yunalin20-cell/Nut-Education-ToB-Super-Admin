import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Lock, Mail, ArrowRight, ShieldCheck, Building2 } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const success = await login(email);
    
    if (success) {
      navigate('/');
    } else {
      setError('账号不存在或密码错误');
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password'); // Dummy password fill
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 p-8 space-y-8">
        
        {/* Header / Logo */}
        <div className="text-center">
            <div className="inline-flex items-center gap-2 font-bold text-2xl tracking-tight mb-6 text-slate-900">
                <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-sm">N</div>
                <span>NutEducation</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">欢迎回来</h2>
            <p className="mt-2 text-slate-500 text-sm">请输入您的账号信息以访问管理后台。</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">邮箱地址</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail size={18} className="text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  placeholder="name@school.edu"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">密码</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock size={18} className="text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-red-600 rounded-full"></span>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
          >
            {isLoading ? '登录中...' : '登录系统'}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Demo Helpers */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-xs text-slate-400 uppercase font-semibold mb-4 text-center">演示账号 (点击快速填充)</p>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => handleQuickLogin('admin@nutedu.com')}
              className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-200 transition-all text-left group"
            >
              <div className="w-8 h-8 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <ShieldCheck size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-700">超级管理员</div>
                <div className="text-[10px] text-slate-400">admin@nutedu.com</div>
              </div>
            </button>

            <button 
              onClick={() => handleQuickLogin('sarah@bj.edu')}
              className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-200 transition-all text-left group"
            >
              <div className="w-8 h-8 rounded bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Building2 size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-700">校级管理员</div>
                <div className="text-[10px] text-slate-400">sarah@bj.edu</div>
              </div>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};