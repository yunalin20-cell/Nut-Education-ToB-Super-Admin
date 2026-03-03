import React, { useState } from 'react';
import { useStore } from '../store';
import { Role, FeedbackType, Feedback } from '../types';
import { 
  MessageSquare, 
  Bug, 
  Lightbulb, 
  Frown, 
  Search, 
  CheckCircle2, 
  Circle,
  Clock,
  Trash2,
  Filter,
  Image as ImageIcon,
  Eye,
  X,
  Maximize2
} from 'lucide-react';

export const Feedbacks: React.FC = () => {
  const { feedbacks, users, schools, currentUser, currentViewRole, updateFeedback } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Detail Modal State
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);

  // Filter Logic
  const filteredFeedbacks = feedbacks.filter(f => {
    // 1. Role Filter
    const matchesRole = currentViewRole === Role.SUPER_ADMIN 
      ? true 
      : f.schoolId === currentUser.schoolId;

    // 2. Search Term
    const user = users.find(u => u.id === f.userId);
    const matchesSearch = f.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user?.name.toLowerCase().includes(searchTerm.toLowerCase());

    // 3. Dropdown Filters
    const matchesType = typeFilter === 'all' || f.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || f.status === statusFilter;

    return matchesRole && matchesSearch && matchesType && matchesStatus;
  });

  // Helper Functions
  const getUserDetails = (userId: string) => {
    const user = users.find(u => u.id === userId);
    const school = schools.find(s => s.id === user?.schoolId);
    return { user, school };
  };

  const getFeedbackIcon = (type: FeedbackType) => {
    switch (type) {
      case 'bug': return <Bug size={16} className="text-red-500" />;
      case 'suggestion': return <Lightbulb size={16} className="text-amber-500" />;
      case 'complaint': return <Frown size={16} className="text-purple-500" />;
      default: return <MessageSquare size={16} className="text-slate-500" />;
    }
  };

  const getTypeLabel = (type: FeedbackType) => {
    switch (type) {
      case 'bug': return '功能异常';
      case 'suggestion': return '产品建议';
      case 'complaint': return '吐槽/其他';
      default: return type;
    }
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString('zh-CN', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">反馈中心</h2>
          <p className="text-slate-500">查看并处理来自老师和学生的反馈意见。</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索内容或提交人..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
             {/* Status Filter */}
             <div className="relative min-w-[100px]">
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="all">全部状态</option>
                  <option value="pending">待处理</option>
                  <option value="resolved">已解决</option>
                </select>
                <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
             </div>

             {/* Type Filter */}
             <div className="relative min-w-[120px]">
                <select 
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="all">全部类型</option>
                  <option value="bug">功能异常</option>
                  <option value="suggestion">产品建议</option>
                  <option value="complaint">吐槽</option>
                </select>
                <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
             </div>
          </div>
        </div>
        
        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 w-64">提交人</th>
                <th className="px-6 py-4 w-32">来源</th>
                <th className="px-6 py-4 w-32">类型</th>
                <th className="px-6 py-4">反馈内容</th>
                <th className="px-6 py-4 w-32">状态</th>
                <th className="px-6 py-4 w-40">时间</th>
                <th className="px-6 py-4 text-right w-32">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredFeedbacks.length === 0 ? (
                 <tr>
                   <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                     暂无反馈记录。
                   </td>
                 </tr>
              ) : (
                filteredFeedbacks.map(feedback => {
                  const { user, school } = getUserDetails(feedback.userId);
                  const hasImages = feedback.images && feedback.images.length > 0;
                  
                  return (
                    <tr key={feedback.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${user?.role === Role.TEACHER ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                            {user?.role === Role.TEACHER ? 'T' : 'S'}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">{user?.name || 'Unknown'}</div>
                            <div className="text-xs text-slate-400">{school?.name || 'Unknown School'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         {user?.role === Role.TEACHER ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                              老师端
                            </span>
                         ) : user?.role === Role.STUDENT ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700 border border-green-100">
                              学生端
                            </span>
                         ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                              管理员
                            </span>
                         )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-700 bg-white border border-slate-200 px-2 py-1 rounded-md w-max shadow-sm">
                          {getFeedbackIcon(feedback.type)}
                          <span className="text-xs font-medium">{getTypeLabel(feedback.type)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-2 cursor-pointer" onClick={() => setSelectedFeedback(feedback)}>
                          <p className="line-clamp-2 text-slate-700 font-medium leading-relaxed">
                            {feedback.content}
                          </p>
                          {hasImages && (
                             <div className="flex items-center gap-2 mt-1">
                               {feedback.images!.slice(0, 3).map((img, idx) => (
                                 <div key={idx} className="relative w-10 h-10 rounded-md overflow-hidden border border-slate-200">
                                   <img src={img} alt="attachment" className="w-full h-full object-cover" />
                                 </div>
                               ))}
                               {feedback.images!.length > 3 && (
                                 <div className="w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center text-xs font-medium text-slate-500 border border-slate-200">
                                   +{feedback.images!.length - 3}
                                 </div>
                               )}
                             </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {feedback.status === 'resolved' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                            <CheckCircle2 size={12} /> 已解决
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 border border-yellow-200">
                            <Clock size={12} /> 待处理
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {formatDate(feedback.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setSelectedFeedback(feedback)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 rounded transition-colors"
                            title="查看详情"
                          >
                            <Eye size={18} />
                          </button>
                          {feedback.status === 'pending' && (
                            <button 
                              onClick={() => updateFeedback(feedback.id, { status: 'resolved' })}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                              title="标记为已解决"
                            >
                              <CheckCircle2 size={18} />
                            </button>
                          )}
                          {feedback.status === 'resolved' && (
                             <button 
                              onClick={() => updateFeedback(feedback.id, { status: 'pending' })}
                              className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded transition-colors"
                              title="重新打开"
                            >
                              <Circle size={18} />
                            </button>
                          )}
                          <button 
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="删除"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feedback Detail Modal */}
      {selectedFeedback && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                   {getFeedbackIcon(selectedFeedback.type)}
                </div>
                <div>
                   <h3 className="text-lg font-bold text-slate-900">反馈详情</h3>
                   <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                     <span>{formatDate(selectedFeedback.createdAt)}</span>
                     <span>•</span>
                     <span className="font-medium">{getUserDetails(selectedFeedback.userId).user?.name}</span>
                   </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedFeedback(null)} 
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Meta Info Bar */}
              <div className="flex flex-wrap gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex flex-col gap-1">
                   <span className="text-xs font-semibold text-slate-400 uppercase">反馈类型</span>
                   <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                     {getTypeLabel(selectedFeedback.type)}
                   </div>
                </div>
                <div className="w-px bg-slate-200 h-10 hidden sm:block"></div>
                <div className="flex flex-col gap-1">
                   <span className="text-xs font-semibold text-slate-400 uppercase">当前状态</span>
                   <div className="flex items-center gap-2 text-sm font-medium">
                      {selectedFeedback.status === 'resolved' ? (
                          <span className="text-green-600 flex items-center gap-1"><CheckCircle2 size={14} /> 已解决</span>
                      ) : (
                          <span className="text-yellow-600 flex items-center gap-1"><Clock size={14} /> 待处理</span>
                      )}
                   </div>
                </div>
                <div className="w-px bg-slate-200 h-10 hidden sm:block"></div>
                 <div className="flex flex-col gap-1">
                   <span className="text-xs font-semibold text-slate-400 uppercase">来源学校</span>
                   <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                     <span className="truncate max-w-[200px]">{getUserDetails(selectedFeedback.userId).school?.name}</span>
                   </div>
                </div>
              </div>

              {/* Text Content */}
              <div>
                 <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                   <MessageSquare size={16} className="text-indigo-500" />
                   详细描述
                 </h4>
                 <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap bg-white p-1">
                   {selectedFeedback.content}
                 </div>
              </div>

              {/* Images Grid */}
              {selectedFeedback.images && selectedFeedback.images.length > 0 && (
                <div>
                   <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                     <ImageIcon size={16} className="text-indigo-500" />
                     附件图片 ({selectedFeedback.images.length})
                   </h4>
                   <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {selectedFeedback.images.map((img, idx) => (
                        <div 
                          key={idx} 
                          className="group relative aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200 cursor-zoom-in"
                          onClick={() => setEnlargedImage(img)}
                        >
                          <img src={img} alt={`attachment-${idx}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                             <Maximize2 className="text-white drop-shadow-md" size={24} />
                          </div>
                        </div>
                      ))}
                   </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
               {selectedFeedback.status === 'pending' ? (
                 <button 
                   onClick={() => {
                     updateFeedback(selectedFeedback.id, { status: 'resolved' });
                     setSelectedFeedback(null);
                   }}
                   className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                 >
                   <CheckCircle2 size={16} />
                   标记为已解决
                 </button>
               ) : (
                 <button 
                   onClick={() => {
                     updateFeedback(selectedFeedback.id, { status: 'pending' });
                     setSelectedFeedback(null);
                   }}
                   className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                 >
                   <Circle size={16} />
                   重新打开问题
                 </button>
               )}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox for Image Zoom */}
      {enlargedImage && (
        <div 
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setEnlargedImage(null)}
        >
           <button 
             className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors"
             onClick={() => setEnlargedImage(null)}
           >
             <X size={32} />
           </button>
           <img 
             src={enlargedImage} 
             alt="enlarged preview" 
             className="max-w-full max-h-full object-contain rounded shadow-2xl"
             onClick={(e) => e.stopPropagation()} 
           />
        </div>
      )}

    </div>
  );
};