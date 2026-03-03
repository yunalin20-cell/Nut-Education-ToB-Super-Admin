import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { Role } from '../types';
import { 
  Building2, 
  Users, 
  GraduationCap, 
  TrendingUp,
  Activity,
  Calendar,
  ChevronDown
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';

// --- MOCK DATASETS FOR DIFFERENT RANGES ---

const MOCK_CHART_DATA = {
  '7d': [
    { name: '周一', students: 45, logins: 320 },
    { name: '周二', students: 52, logins: 450 },
    { name: '周三', students: 38, logins: 410 },
    { name: '周四', students: 65, logins: 580 },
    { name: '周五', students: 48, logins: 490 },
    { name: '周六', students: 25, logins: 180 },
    { name: '周日', students: 30, logins: 210 },
  ],
  '30d': [
    { name: '1-5日', students: 210, logins: 1500 },
    { name: '6-10日', students: 180, logins: 1350 },
    { name: '11-15日', students: 250, logins: 1890 },
    { name: '16-20日', students: 310, logins: 2400 },
    { name: '21-25日', students: 280, logins: 2100 },
    { name: '26-30日', students: 190, logins: 1600 },
  ],
  '6m': [
    { name: '1月', students: 400, logins: 2400 },
    { name: '2月', students: 300, logins: 1398 },
    { name: '3月', students: 200, logins: 9800 },
    { name: '4月', students: 278, logins: 3908 },
    { name: '5月', students: 189, logins: 4800 },
    { name: '6月', students: 239, logins: 3800 },
  ]
};

const MOCK_TRENDS = {
  '7d': {
    school: '本周 +0',
    teacher: '周环比 +2%',
    student: '95% 活跃',
    usage: '总授权额度'
  },
  '30d': {
    school: '本月 +2',
    teacher: '月环比 +12%',
    student: '89% 活跃',
    usage: '总授权额度'
  },
  '6m': {
    school: '半年 +5',
    teacher: '半年增长 45%',
    student: '平均 82% 活跃',
    usage: '总授权额度'
  }
};

type TimeRange = '7d' | '30d' | '6m';

export const Dashboard: React.FC = () => {
  const { schools, users, currentUser, currentViewRole } = useStore();
  
  // Date Range State
  const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);
  const [activeRange, setActiveRange] = useState<TimeRange>('30d');
  const [dateLabel, setDateLabel] = useState('最近 30 天');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Filter stats based on view role
  const relevantSchools = currentViewRole === Role.SUPER_ADMIN ? schools : schools.filter(s => s.id === currentUser.schoolId);
  const relevantUsers = currentViewRole === Role.SUPER_ADMIN ? users : users.filter(u => u.schoolId === currentUser.schoolId);
  
  // Base Stats (Totals do not change based on date filter in this design, only trends do)
  const stats = {
    totalSchools: relevantSchools.length,
    totalTeachers: relevantUsers.filter(u => u.role === Role.TEACHER).length,
    totalStudents: relevantUsers.filter(u => u.role === Role.STUDENT).length,
    totalSeats: relevantSchools.reduce((acc, s) => acc + s.maxAccounts, 0),
  };

  // Derived Data based on Active Range
  const currentChartData = useMemo(() => MOCK_CHART_DATA[activeRange], [activeRange]);
  const currentTrends = useMemo(() => MOCK_TRENDS[activeRange], [activeRange]);

  const handlePresetSelect = (range: TimeRange, label: string) => {
    setActiveRange(range);
    setDateLabel(label);
    setIsDateMenuOpen(false);
    setStartDate('');
    setEndDate('');
  };

  const handleCustomApply = () => {
    if (startDate && endDate) {
      setDateLabel(`${startDate} 至 ${endDate}`);
      setActiveRange('30d'); // Fallback to 30d visualization for custom range for now
      setIsDateMenuOpen(false);
    }
  };

  return (
    <div className="space-y-6" onClick={() => isDateMenuOpen && setIsDateMenuOpen(false)}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">控制台</h2>
          <p className="text-slate-500">欢迎回来，今日概览。</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative" onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setIsDateMenuOpen(!isDateMenuOpen)}
              className="flex items-center gap-2 pl-3 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:border-slate-300 transition-colors shadow-sm min-w-[160px]"
            >
              <Calendar size={16} className="text-slate-400" />
              <span className="flex-1 text-left truncate">{dateLabel}</span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {isDateMenuOpen && (
              <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-slate-100 p-4 w-72 z-50">
                <div className="space-y-1 mb-4">
                  <button
                    onClick={() => handlePresetSelect('7d', '最近 7 天')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeRange === '7d' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    最近 7 天
                  </button>
                  <button
                    onClick={() => handlePresetSelect('30d', '最近 30 天')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeRange === '30d' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    最近 30 天
                  </button>
                  <button
                    onClick={() => handlePresetSelect('6m', '最近 6 个月')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeRange === '6m' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    最近 6 个月
                  </button>
                </div>
                
                <div className="border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold text-slate-500 mb-2">自定义日期</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input 
                        type="date" 
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 text-slate-600"
                      />
                      <span className="text-slate-300">-</span>
                      <input 
                        type="date" 
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 text-slate-600"
                      />
                    </div>
                    <button 
                      onClick={handleCustomApply}
                      disabled={!startDate || !endDate}
                      className="w-full bg-indigo-600 text-white text-xs py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      应用自定义时间
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {currentViewRole === Role.SUPER_ADMIN && (
          <StatCard 
            title="学校总数" 
            value={stats.totalSchools} 
            icon={Building2} 
            trend={currentTrends.school}
            color="indigo" 
          />
        )}
        <StatCard 
          title="活跃老师" 
          value={stats.totalTeachers} 
          icon={Users} 
          trend={currentTrends.teacher}
          color="blue" 
        />
        <StatCard 
          title="学生总数" 
          value={stats.totalStudents} 
          icon={GraduationCap} 
          trend={currentTrends.student}
          color="emerald" 
        />
        <StatCard 
          title="已售总席位" 
          value={stats.totalSeats} 
          icon={Activity} 
          trend={currentTrends.usage}
          color="amber" 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-slate-800">平台活跃度</h3>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-indigo-500 rounded-full"></div> 登录数</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-slate-300 rounded-full"></div> 操作数</span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  cursor={{fill: '#f1f5f9'}}
                />
                <Bar dataKey="logins" name="登录数" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="students" name="操作数" fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-6">学生增长趋势</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={currentChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                <Tooltip />
                <Line type="monotone" name="活跃人次" dataKey="logins" stroke="#10b981" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{title: string, value: number, icon: any, trend: string, color: string}> = ({title, value, icon: Icon, trend, color}) => {
  const colorClasses: Record<string, string> = {
    indigo: 'bg-indigo-100 text-indigo-600',
    blue: 'bg-blue-100 text-blue-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    amber: 'bg-amber-100 text-amber-600',
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon size={24} />
        </div>
        <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
          <TrendingUp size={12} className="mr-1" />
          {trend}
        </span>
      </div>
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className="text-3xl font-bold text-slate-900 mt-1">{value}</h3>
      </div>
    </div>
  );
}