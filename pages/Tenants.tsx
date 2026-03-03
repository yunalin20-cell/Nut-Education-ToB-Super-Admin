import React, { useState } from 'react';
import { useStore } from '../store';
import { School } from '../types';
import { Badge } from '../components/ui/Badge';
import { Plus, Search, MoreVertical, Building2, Calendar, Users, Edit2, Ban, AlertCircle } from 'lucide-react';

export const Tenants: React.FC = () => {
  const { schools, users, addSchool, updateSchool } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<School>>({
    name: '',
    maxAccounts: 100,
    validUntil: '',
  });

  const filteredSchools = schools.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSchoolUserCount = (schoolId: string) => {
    return users.filter(u => u.schoolId === schoolId).length;
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: '', maxAccounts: 100, validUntil: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (school: School) => {
    setEditingId(school.id);
    setFormData({
      name: school.name,
      maxAccounts: school.maxAccounts,
      validUntil: school.validUntil,
    });
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', maxAccounts: 100, validUntil: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      updateSchool(editingId, {
        name: formData.name,
        maxAccounts: formData.maxAccounts,
        validUntil: formData.validUntil,
      });
    } else {
      const newSchool: School = {
        id: crypto.randomUUID(),
        name: formData.name || 'New School',
        logoUrl: `https://picsum.photos/seed/${Date.now()}/200/200`,
        maxAccounts: formData.maxAccounts || 100,
        validUntil: formData.validUntil || '2025-12-31',
        status: 'active'
      };
      addSchool(newSchool);
    }
    handleClose();
  };

  // Helper to get local date string YYYY-MM-DD for comparison
  const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const todayStr = getTodayStr();

  // Calculate stats for the editing school to enforce min limits
  const editingSchoolCurrentUsage = editingId ? getSchoolUserCount(editingId) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">学校管理</h2>
          <p className="text-slate-500">管理学校实例及有效期。</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={18} />
          <span>新建学校</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索学校..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">学校</th>
                <th className="px-6 py-4">状态</th>
                <th className="px-6 py-4">有效期至</th>
                <th className="px-6 py-4 w-48">账号使用情况 (已用/上限)</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSchools.map(school => {
                const isExpired = school.validUntil < todayStr;
                const displayStatus = isExpired ? 'expired' : school.status;
                const userCount = getSchoolUserCount(school.id);
                const usagePercent = school.maxAccounts > 0 ? (userCount / school.maxAccounts) * 100 : 100;
                const isNearLimit = usagePercent >= 90;

                return (
                  <tr key={school.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={school.logoUrl} alt={school.name} className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                        <div>
                          <div className="font-medium text-slate-900">{school.name}</div>
                          <div className="text-xs text-slate-400">ID: {school.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={displayStatus} />
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-2 ${isExpired ? 'text-red-600 font-medium' : ''}`}>
                        <Calendar size={14} className={isExpired ? 'text-red-500' : 'text-slate-400'} />
                        <span>{school.validUntil}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-full max-w-[180px]">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="font-medium text-slate-700">{userCount} <span className="text-slate-400 font-normal">/ {school.maxAccounts}</span></span>
                          <span className={`text-xs ${isNearLimit ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
                            {usagePercent.toFixed(0)}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${isNearLimit ? 'bg-red-500' : 'bg-indigo-500'}`} 
                            style={{ width: `${Math.min(usagePercent, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleOpenEdit(school)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => updateSchool(school.id, { status: school.status === 'active' ? 'disabled' : 'active' })}
                          className={`p-2 rounded-lg transition-colors ${school.status === 'disabled' ? 'text-red-600 bg-red-50 hover:bg-red-100' : 'text-slate-400 hover:text-red-600 hover:bg-red-50'}`}
                        >
                          <Ban size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingId ? '编辑学校信息' : '新增学校'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">学校名称</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">账号配额 (Max Accounts)</label>
                <input 
                  type="number" 
                  required
                  min={editingId ? editingSchoolCurrentUsage : 0}
                  value={formData.maxAccounts}
                  onChange={e => setFormData({...formData, maxAccounts: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {editingId && (
                  <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                    <AlertCircle size={12} className="text-slate-400" />
                    当前已占用: {editingSchoolCurrentUsage} 个账号，不可低于此值。
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">有效期至</label>
                <input 
                  type="date" 
                  required
                  value={formData.validUntil}
                  onChange={e => setFormData({...formData, validUntil: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={handleClose}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  {editingId ? '保存' : '创建'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};