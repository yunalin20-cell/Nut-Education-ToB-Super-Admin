import React, { useState, useRef } from 'react';
import { useStore } from '../store';
import { Role, User } from '../types';
import { Badge } from '../components/ui/Badge';
import { Search, Upload, FileSpreadsheet, UserPlus, GraduationCap, Settings, X, Download, School as SchoolIcon, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Students: React.FC = () => {
  const { users, schools, currentUser, currentViewRole, addUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal States
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  
  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    schoolId: '',
    graduationYear: 2025
  });

  const navigate = useNavigate();

  // Filter students based on role and school
  const filteredStudents = users.filter(u => {
    const isStudent = u.role === Role.STUDENT;
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSchool = currentViewRole === Role.SUPER_ADMIN ? true : u.schoolId === currentUser.schoolId;
    return isStudent && matchesSearch && matchesSchool;
  });

  const getCounselorNames = (counselorIds?: string[]) => {
    if (!counselorIds || counselorIds.length === 0) return '未分配';
    const names = counselorIds.map(id => {
      const counselor = users.find(u => u.id === id);
      return counselor ? counselor.name : null;
    }).filter(Boolean);
    
    return names.length > 0 ? names.join(', ') : '未知';
  };

  const getSchoolName = (schoolId: string) => {
    return schools.find(s => s.id === schoolId)?.name || '未知学校';
  };

  // Helper to check quota
  const checkSchoolQuota = (schoolId: string, amountToAdd: number = 1): boolean => {
    const school = schools.find(s => s.id === schoolId);
    if (!school) return false;
    
    const currentUsage = users.filter(u => u.schoolId === schoolId).length;
    if (currentUsage + amountToAdd > school.maxAccounts) {
      alert(`操作失败：该学校账号额度已满！\n当前使用：${currentUsage} / ${school.maxAccounts}，尝试添加：${amountToAdd}。`);
      return false;
    }
    return true;
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFileName(e.target.files[0].name);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const closeImportModal = () => {
    setIsImportModalOpen(false);
    setSelectedFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSimulatedImport = () => {
    // Determine target school
    const schoolId = currentViewRole === Role.SUPER_ADMIN 
      ? (schools.length > 0 ? schools[0].id : '') 
      : currentUser.schoolId;
      
    if (!schoolId) {
      alert("无法导入：未找到学校信息");
      return;
    }

    if (!selectedFileName) {
      alert("请先上传 Excel 文件");
      return;
    }

    // Check quota for 5 mock students
    if (!checkSchoolQuota(schoolId, 5)) {
      return;
    }

    setIsImporting(true);
    // Simulate API delay
    setTimeout(() => {
      // Add mock students
      for (let i = 0; i < 5; i++) {
        addUser({
          id: crypto.randomUUID(),
          name: `导入学生 ${i + 1}`,
          email: `student${Date.now()}_${i}@school.edu`,
          role: Role.STUDENT,
          schoolId: schoolId,
          status: 'active',
          graduationYear: 2026,
          assignedCounselorIds: ['u2']
        });
      }
      setIsImporting(false);
      closeImportModal();
      alert(`成功导入 5 名学生到 ${getSchoolName(schoolId)}`);
    }, 1500);
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    
    const defaultSchoolId = schools.length > 0 ? schools[0].id : '';
    const schoolId = currentViewRole === Role.SUPER_ADMIN 
      ? (newStudent.schoolId || defaultSchoolId) 
      : currentUser.schoolId;
    
    if (!schoolId) {
       alert("错误：必须选择或关联一个学校");
       return;
    }

    if (!checkSchoolQuota(schoolId, 1)) {
      return;
    }

    addUser({
      id: crypto.randomUUID(),
      name: newStudent.name,
      email: newStudent.email,
      role: Role.STUDENT,
      schoolId: schoolId,
      status: 'active',
      graduationYear: newStudent.graduationYear,
      assignedCounselorIds: [] // Unassigned initially
    });
    
    setNewStudent({ name: '', email: '', schoolId: '', graduationYear: 2025 });
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">学生管理</h2>
          <p className="text-slate-500">管理学生档案及顾问分配。</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Upload size={18} />
            <span>导入 Excel</span>
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <UserPlus size={18} />
            <span>添加学生</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索学生..." 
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
                <th className="px-6 py-4">学生姓名</th>
                {currentViewRole === Role.SUPER_ADMIN && (
                  <th className="px-6 py-4">所属学校</th>
                )}
                <th className="px-6 py-4">毕业年份</th>
                <th className="px-6 py-4">指导老师 (顾问)</th>
                <th className="px-6 py-4">状态</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={currentViewRole === Role.SUPER_ADMIN ? 6 : 5} className="px-6 py-12 text-center text-slate-400">
                    未找到学生，请尝试导入或添加。
                  </td>
                </tr>
              ) : (
                filteredStudents.map(student => (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{student.name}</div>
                      <div className="text-xs text-slate-400">{student.email}</div>
                    </td>
                    {currentViewRole === Role.SUPER_ADMIN && (
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <SchoolIcon size={14} className="text-slate-400" />
                          <span className="text-slate-700">{getSchoolName(student.schoolId)}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <GraduationCap size={14} className="text-slate-400" />
                        <span>{student.graduationYear} 届</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 max-w-[200px] truncate">
                         <div className={`w-2 h-2 rounded-full ${student.assignedCounselorIds && student.assignedCounselorIds.length > 0 ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                         <span title={getCounselorNames(student.assignedCounselorIds)}>{getCounselorNames(student.assignedCounselorIds)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={student.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button 
                         onClick={() => navigate(`/students/${student.id}`)}
                         className="text-indigo-600 hover:text-indigo-800 font-medium text-xs flex items-center gap-1 ml-auto border border-indigo-200 px-3 py-1.5 rounded-md hover:bg-indigo-50"
                       >
                         <Settings size={14} />
                         管理档案
                       </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileSpreadsheet size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">批量导入学生</h3>
              <p className="text-slate-500 mt-2">上传包含学生姓名、邮箱及毕业年份的 Excel 文件 (.xlsx)。</p>
            </div>

            <input 
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
            />

            <div 
              onClick={triggerFileUpload}
              className="border-2 border-dashed border-indigo-200 bg-indigo-50/30 rounded-xl p-8 text-center hover:bg-indigo-50 transition-colors cursor-pointer mb-4 flex flex-col items-center justify-center min-h-[160px]"
            >
              {selectedFileName ? (
                <>
                  <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
                     <CheckCircle size={24} />
                  </div>
                  <p className="text-slate-900 font-medium break-all px-4">{selectedFileName}</p>
                  <p className="text-xs text-slate-500 mt-1">点击更换文件</p>
                </>
              ) : (
                <>
                  <p className="text-indigo-600 font-medium text-lg mb-1">点击上传文件</p>
                  <p className="text-sm text-slate-400">或拖拽文件至此</p>
                </>
              )}
            </div>

            <button className="w-full flex items-center justify-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 hover:underline mb-8">
               <Download size={14} />
               下载 Excel 模版
            </button>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
              <button 
                onClick={closeImportModal}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                disabled={isImporting}
              >
                取消
              </button>
              <button 
                onClick={handleSimulatedImport}
                disabled={isImporting}
                className={`px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 ${!selectedFileName ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isImporting ? (
                  <>处理中...</>
                ) : (
                  <>确认导入</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">添加学生</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">姓名</label>
                <input 
                  type="text"
                  required
                  placeholder="请输入学生姓名"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newStudent.name}
                  onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">邮箱</label>
                <input 
                  type="email"
                  required
                  placeholder="student@example.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newStudent.email}
                  onChange={e => setNewStudent({...newStudent, email: e.target.value})}
                />
              </div>

              {currentViewRole === Role.SUPER_ADMIN && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">所属学校</label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newStudent.schoolId}
                    onChange={e => setNewStudent({...newStudent, schoolId: e.target.value})}
                  >
                    <option value="" disabled>选择学校</option>
                    {schools.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">毕业年份</label>
                <input 
                  type="number"
                  required
                  placeholder="2025"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={newStudent.graduationYear}
                  onChange={e => setNewStudent({...newStudent, graduationYear: parseInt(e.target.value)})}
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