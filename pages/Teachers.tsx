import React, { useState } from 'react';
import { useStore } from '../store';
import { Role, User } from '../types';
import { Badge } from '../components/ui/Badge';
import { Plus, Search, Mail, School as SchoolIcon, UserPlus, Filter, X } from 'lucide-react';

export const Teachers: React.FC = () => {
  const { users, schools, currentUser, currentViewRole, addUser, updateUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('');
  
  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    email: '',
    schoolId: '',
    grade: ''
  });
  
  // Filtering logic
  const filteredUsers = users.filter(u => {
    const isTeacher = u.role === Role.TEACHER;
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    // School Access Logic
    let matchesSchool = true;
    if (currentViewRole === Role.SUPER_ADMIN) {
      if (schoolFilter) {
        matchesSchool = u.schoolId === schoolFilter;
      }
    } else {
      matchesSchool = u.schoolId === currentUser.schoolId;
    }

    return isTeacher && matchesSearch && matchesSchool;
  });

  const getSchoolName = (id: string) => schools.find(s => s.id === id)?.name || '未知学校';

  // Helper to check quota
  const checkSchoolQuota = (schoolId: string): boolean => {
    const school = schools.find(s => s.id === schoolId);
    if (!school) return false;
    
    const currentUsage = users.filter(u => u.schoolId === schoolId).length;
    if (currentUsage >= school.maxAccounts) {
      alert(`操作失败：该学校账号额度已满！\n当前使用：${currentUsage} / ${school.maxAccounts}`);
      return false;
    }
    return true;
  };

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const schoolIdToUse = currentViewRole === Role.SUPER_ADMIN ? (newTeacher.schoolId || schools[0].id) : currentUser.schoolId;

    if (!checkSchoolQuota(schoolIdToUse)) {
      return;
    }

    addUser({
      id: crypto.randomUUID(),
      name: newTeacher.name,
      email: newTeacher.email,
      role: Role.TEACHER,
      schoolId: schoolIdToUse,
      status: 'active',
      grade: newTeacher.grade || '12'
    });

    setNewTeacher({ name: '', email: '', schoolId: '', grade: '' });
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">老师管理</h2>
          <p className="text-slate-500">管理老师账号及班级分配。</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <UserPlus size={18} />
          <span>添加老师</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索姓名或邮箱..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
            />
          </div>
          <div className="flex items-center gap-2">
            {currentViewRole === Role.SUPER_ADMIN && (
              <div className="relative">
                <select
                  value={schoolFilter}
                  onChange={(e) => setSchoolFilter(e.target.value)}
                  className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-10 pr-8 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="">全部学校</option>
                  {schools.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">老师</th>
                {currentViewRole === Role.SUPER_ADMIN && (
                  <th className="px-6 py-4">所属学校</th>
                )}
                <th className="px-6 py-4">负责年级</th>
                <th className="px-6 py-4">状态</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredUsers.length === 0 ? (
                 <tr>
                   <td colSpan={currentViewRole === Role.SUPER_ADMIN ? 5 : 4} className="px-6 py-12 text-center text-slate-400">
                     未找到符合条件的老师。
                   </td>
                 </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{user.name}</div>
                          <div className="flex items-center gap-1 text-xs text-slate-400">
                            <Mail size={10} />
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    {currentViewRole === Role.SUPER_ADMIN && (
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-900">
                          <SchoolIcon size={14} className="text-slate-400" />
                          <span>{getSchoolName(user.schoolId)}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <span className="inline-block px-2 py-1 bg-slate-100 rounded text-xs font-medium text-slate-600">
                        {user.grade || 'N/A'} 年级
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={user.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => updateUser(user.id, { status: user.status === 'active' ? 'disabled' : 'active' })}
                        className="text-indigo-600 hover:text-indigo-800 font-medium text-xs"
                      >
                        {user.status === 'active' ? '禁用' : '启用'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Teacher Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">添加老师</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddTeacher} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">姓名</label>
                <input 
                  type="text"
                  required
                  placeholder="请输入老师姓名"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newTeacher.name}
                  onChange={e => setNewTeacher({...newTeacher, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">邮箱</label>
                <input 
                  type="email"
                  required
                  placeholder="teacher@example.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newTeacher.email}
                  onChange={e => setNewTeacher({...newTeacher, email: e.target.value})}
                />
              </div>
              
              {currentViewRole === Role.SUPER_ADMIN && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">所属学校</label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newTeacher.schoolId}
                    onChange={e => setNewTeacher({...newTeacher, schoolId: e.target.value})}
                  >
                    <option value="" disabled>选择学校</option>
                    {schools.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">负责年级</label>
                <input 
                  type="text"
                  required
                  placeholder="例如: 12"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newTeacher.grade}
                  onChange={e => setNewTeacher({...newTeacher, grade: e.target.value})}
                />
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  创建账号
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};