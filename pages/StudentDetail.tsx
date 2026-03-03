import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Eye, 
  AlertTriangle,
  Edit2,
  X,
  FileText,
  UserPlus,
  Users
} from 'lucide-react';
import { Application, ApplicationResult, Recommendation, BragSheetStatus, WritingStatus, Role } from '../types';

export const StudentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { users, applications, recommendations, updateApplication, updateRecommendation, updateUser } = useStore();

  const student = users.find(u => u.id === id);
  const studentApps = applications.filter(a => a.studentId === id);
  const studentRecs = recommendations.filter(r => r.studentId === id);

  // Edit States
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [editingRec, setEditingRec] = useState<Recommendation | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  
  // View States
  const [viewingContent, setViewingContent] = useState<string | null>(null);

  // Counselor Assignment State (Temporary for modal)
  const [tempCounselorIds, setTempCounselorIds] = useState<string[]>([]);

  if (!student) {
    return <div className="p-8 text-center">Student not found</div>;
  }

  // Get available teachers in the student's school
  const availableTeachers = users.filter(u => u.role === Role.TEACHER && u.schoolId === student.schoolId);
  
  // Get currently assigned counselors objects
  const assignedCounselors = (student.assignedCounselorIds || []).map(cid => users.find(u => u.id === cid)).filter(Boolean);

  // --- Handlers ---
  const handleSaveApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingApp) {
      updateApplication(editingApp.id, {
        result: editingApp.result,
        notificationDate: editingApp.notificationDate
      });
      setEditingApp(null);
    }
  };

  const handleSaveRec = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRec) {
      updateRecommendation(editingRec.id, {
        writingStatus: editingRec.writingStatus,
        content: editingRec.content
      });
      setEditingRec(null);
    }
  };

  const handleOpenAssignModal = () => {
    setTempCounselorIds(student.assignedCounselorIds || []);
    setIsAssignModalOpen(true);
  };

  const handleSaveCounselors = () => {
    updateUser(student.id, { assignedCounselorIds: tempCounselorIds });
    setIsAssignModalOpen(false);
  };

  const toggleCounselorSelection = (teacherId: string) => {
    if (tempCounselorIds.includes(teacherId)) {
      setTempCounselorIds(tempCounselorIds.filter(id => id !== teacherId));
    } else {
      setTempCounselorIds([...tempCounselorIds, teacherId]);
    }
  };

  const handleViewContent = (content: string) => {
    setViewingContent(content);
  };

  // --- Components ---
  const ResultBadge: React.FC<{ result: ApplicationResult }> = ({ result }) => {
    const styles: Record<string, string> = {
      Pending: 'bg-slate-100 text-slate-600 border-slate-200',
      Admitted: 'bg-green-50 text-green-600 border-green-200',
      Deferred: 'bg-orange-50 text-orange-600 border-orange-200',
      Rejected: 'bg-red-50 text-red-600 border-red-200',
      Waitlisted: 'bg-yellow-50 text-yellow-600 border-yellow-200',
      Canceled: 'bg-gray-100 text-gray-400 border-gray-200',
    };

    const icons: Record<string, any> = {
      Pending: Clock,
      Admitted: CheckCircle2,
      Deferred: AlertTriangle,
      Rejected: XCircle,
      Waitlisted: AlertCircle,
      Canceled: XCircle,
    };

    const Icon = icons[result] || Clock;

    return (
      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-sm font-medium border ${styles[result] || styles.Pending}`}>
        <Icon size={14} />
        {result}
      </div>
    );
  };

  const BragSheetBadge: React.FC<{ status: BragSheetStatus }> = ({ status }) => {
    if (status === 'Submitted') {
      return (
        <span className="inline-flex items-center gap-1 text-green-600 bg-green-50 border border-green-200 px-2 py-1 rounded text-xs font-medium">
          <CheckCircle2 size={12} />
          已提交
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-red-500 bg-red-50 border border-red-100 px-2 py-1 rounded text-xs font-medium">
        <AlertCircle size={12} />
        待填报
      </span>
    );
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{student.name} 的档案</h2>
            <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
              <span>{student.email}</span>
              <span>•</span>
              <span>{student.graduationYear} 届</span>
            </div>
          </div>
        </div>
        
        {/* Counselor Section in Header */}
        <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="flex items-center gap-2 text-indigo-600">
             <Users size={18} />
             <span className="text-xs font-bold uppercase tracking-wider">指导老师</span>
          </div>
          <div className="h-8 w-px bg-slate-200 mx-2 hidden md:block"></div>
          <div className="flex items-center gap-3">
             {assignedCounselors.length > 0 ? (
               <div className="flex -space-x-2">
                 {assignedCounselors.map((c, i) => (
                   <div key={c?.id || i} className="w-8 h-8 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center text-xs text-indigo-700 font-bold" title={c?.name}>
                     {c?.name.charAt(0)}
                   </div>
                 ))}
               </div>
             ) : (
               <span className="text-sm text-slate-400 italic">未分配</span>
             )}
             
             <div className="flex flex-col">
               <span className="text-sm font-semibold text-slate-900">
                 {assignedCounselors.length > 0 ? assignedCounselors.map(c => c?.name).join(', ') : '暂无'}
               </span>
               <span className="text-xs text-slate-400">
                 {assignedCounselors.length} 位顾问
               </span>
             </div>
          </div>
          <button 
            onClick={handleOpenAssignModal}
            className="ml-2 p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="分配顾问"
          >
            <Edit2 size={16} />
          </button>
        </div>
      </div>

      {/* Section 1: Recommendation Letters */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800">推荐信管理</h3>
          {/* Removed "Add Recommender" button as requested */}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-700 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">推荐人</th>
                <th className="px-6 py-4">角色/学科</th>
                <th className="px-6 py-4">Brag Sheet (学生素材)</th>
                <th className="px-6 py-4">撰写状态</th>
                <th className="px-6 py-4">推荐信内容</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {studentRecs.length === 0 ? (
                 <tr><td colSpan={6} className="p-6 text-center text-slate-400">暂无推荐信任务</td></tr>
              ) : (
                studentRecs.map(rec => (
                  <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{rec.recommenderName}</td>
                    <td className="px-6 py-4 text-slate-600">{rec.role}</td>
                    <td className="px-6 py-4">
                      <BragSheetBadge status={rec.bragSheetStatus} />
                    </td>
                    <td className="px-6 py-4">
                      {rec.writingStatus === 'Submitted' ? (
                         <span className="text-green-600 font-medium">已提交</span>
                      ) : rec.writingStatus === 'InProgress' ? (
                         <span className="text-indigo-600 font-medium">撰写中</span>
                      ) : (
                         <span className="text-slate-400">未开始</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {rec.content ? (
                        <button 
                          onClick={() => handleViewContent(rec.content!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-800 rounded-md text-xs font-medium hover:bg-orange-100 transition-colors"
                        >
                          <Eye size={12} />
                          查看内容
                        </button>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setEditingRec({...rec})}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="编辑推荐信状态"
                      >
                        <Edit2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Application Tracking */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800">申请与录取追踪</h3>
          {/* Removed "Add Application" button as requested */}
        </div>
        
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-700 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">学校</th>
                <th className="px-6 py-4">专业</th>
                <th className="px-6 py-4">申请轮次</th>
                <th className="px-6 py-4">录取结果</th>
                <th className="px-6 py-4">通知日期</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {studentApps.length === 0 ? (
                 <tr><td colSpan={6} className="p-6 text-center text-slate-400">暂无申请记录</td></tr>
              ) : (
                studentApps.map(app => (
                  <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{app.universityName}</td>
                    <td className="px-6 py-4 text-slate-600">{app.major}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs font-medium text-slate-700">
                        {app.round}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <ResultBadge result={app.result} />
                    </td>
                    <td className="px-6 py-4 text-slate-500 tabular-nums">
                      {app.notificationDate || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setEditingApp({...app})}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="编辑录取结果"
                      >
                        <Edit2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* --- Modals --- */}
      
      {/* Assign Counselor Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">分配指导老师</h3>
              <button onClick={() => setIsAssignModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <p className="text-sm text-slate-500 mb-4">请为 <span className="font-semibold text-slate-700">{student.name}</span> 选择负责的指导老师（可多选）。</p>
            
            <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 mb-6">
               {availableTeachers.length === 0 ? (
                 <div className="p-4 text-center text-slate-400 text-sm">该学校暂无其他老师账号</div>
               ) : (
                 availableTeachers.map(teacher => {
                   const isSelected = tempCounselorIds.includes(teacher.id);
                   return (
                     <div 
                        key={teacher.id} 
                        className={`flex items-center justify-between p-3 cursor-pointer transition-colors ${isSelected ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                        onClick={() => toggleCounselorSelection(teacher.id)}
                     >
                        <div className="flex items-center gap-3">
                           <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isSelected ? 'bg-indigo-200 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
                             {teacher.name.charAt(0)}
                           </div>
                           <div>
                             <div className={`text-sm font-medium ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>{teacher.name}</div>
                             <div className="text-xs text-slate-400">{teacher.email}</div>
                           </div>
                        </div>
                        {isSelected && <CheckCircle2 size={18} className="text-indigo-600" />}
                     </div>
                   );
                 })
               )}
            </div>

            <div className="flex justify-end gap-3">
              <button 
                type="button" 
                onClick={() => setIsAssignModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                取消
              </button>
              <button 
                type="button" 
                onClick={handleSaveCounselors}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                确认分配
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Application Edit Modal */}
      {editingApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">更新录取状态</h3>
              <button onClick={() => setEditingApp(null)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="mb-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
              <span className="font-semibold">{editingApp.universityName}</span> - {editingApp.major} ({editingApp.round})
            </div>
            <form onSubmit={handleSaveApp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">录取结果</label>
                <select 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingApp.result}
                  onChange={e => setEditingApp({...editingApp, result: e.target.value as ApplicationResult})}
                >
                  <option value="Pending">Pending (等待中)</option>
                  <option value="Admitted">Admitted (录取)</option>
                  <option value="Deferred">Deferred (延迟)</option>
                  <option value="Waitlisted">Waitlisted (候补)</option>
                  <option value="Rejected">Rejected (拒绝)</option>
                  <option value="Canceled">Canceled (撤销)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">通知日期</label>
                <input 
                  type="date"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingApp.notificationDate || ''}
                  onChange={e => setEditingApp({...editingApp, notificationDate: e.target.value})}
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setEditingApp(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  保存更改
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Recommendation Edit Modal */}
      {editingRec && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">管理推荐信</h3>
              <button onClick={() => setEditingRec(null)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="mb-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
              推荐人: <span className="font-semibold">{editingRec.recommenderName}</span> ({editingRec.role})
            </div>
            <form onSubmit={handleSaveRec} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">撰写状态</label>
                <select 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingRec.writingStatus}
                  onChange={e => setEditingRec({...editingRec, writingStatus: e.target.value as WritingStatus})}
                >
                  <option value="NotStarted">未开始</option>
                  <option value="InProgress">撰写中</option>
                  <option value="Submitted">已提交</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">推荐信内容</label>
                <textarea 
                  rows={10}
                  placeholder="请在此直接粘贴推荐信文本内容..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                  value={editingRec.content || ''}
                  onChange={e => setEditingRec({...editingRec, content: e.target.value})}
                />
                <p className="text-xs text-slate-500 mt-1">仅支持纯文本输入。</p>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setEditingRec(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  保存更改
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Content View Modal */}
      {viewingContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <FileText size={20} className="text-indigo-600" />
                推荐信内容预览
              </h3>
              <button onClick={() => setViewingContent(null)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-50 p-4 rounded-lg text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {viewingContent}
            </div>
            <div className="mt-4 flex justify-end">
              <button 
                onClick={() => setViewingContent(null)}
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
