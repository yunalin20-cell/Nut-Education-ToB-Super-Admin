import React, { createContext, useContext, useState, useEffect } from 'react';
import { School, User, Role, Application, Recommendation, Feedback } from './types';

// Constants for Fixed UUIDs to ensure demo consistency
const DEMO_SCHOOL_IDS = {
  SH: '99c7072d-d6ef-44c6-b287-14f2736e9b92',
  BJ: 'a4e1b2c3-d4e5-6f7a-8b9c-0d1e2f3a4b5c',
  SZ: 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e'
};

const MOCK_SCHOOLS: School[] = [
  { id: DEMO_SCHOOL_IDS.SH, name: '上海国际中学', logoUrl: 'https://picsum.photos/id/1/200/200', validUntil: '2026-12-31', maxAccounts: 50, status: 'active' },
  { id: DEMO_SCHOOL_IDS.BJ, name: '北京环球学院', logoUrl: 'https://picsum.photos/id/2/200/200', validUntil: '2025-06-30', maxAccounts: 200, status: 'active' },
  { id: DEMO_SCHOOL_IDS.SZ, name: '深圳未来学校', logoUrl: 'https://picsum.photos/id/3/200/200', validUntil: '2024-01-01', maxAccounts: 100, status: 'expired' },
];

const MOCK_USERS: User[] = [
  // Super Admin
  { id: 'u1', name: '系统管理员', email: 'admin@nutedu.com', role: Role.SUPER_ADMIN, schoolId: '0', status: 'active' },
  // School 1 Users
  { id: 'u2', name: '张老师 (John)', email: 'john@sh.edu', role: Role.TEACHER, schoolId: DEMO_SCHOOL_IDS.SH, status: 'active', grade: '12' },
  { id: 'u3', name: '李艾丽 (Alice)', email: 'alice@sh.edu', role: Role.STUDENT, schoolId: DEMO_SCHOOL_IDS.SH, status: 'active', assignedCounselorIds: ['u2'], graduationYear: 2025 },
  { id: 'u4', name: '王鲍勃 (Bob)', email: 'bob@sh.edu', role: Role.STUDENT, schoolId: DEMO_SCHOOL_IDS.SH, status: 'active', assignedCounselorIds: ['u2'], graduationYear: 2025 },
  // School 2 Users
  { id: 'u5', name: '萨拉管理员', email: 'sarah@bj.edu', role: Role.SCHOOL_ADMIN, schoolId: DEMO_SCHOOL_IDS.BJ, status: 'active' },
];

const MOCK_APPLICATIONS: Application[] = [
  { id: 'a1', studentId: 'u3', universityName: 'Carnegie Mellon Univ', major: 'CS', round: 'ED1', result: 'Pending' },
  { id: 'a2', studentId: 'u3', universityName: 'UIUC', major: 'CS', round: 'EA', result: 'Admitted', notificationDate: '2024-12-15' },
  { id: 'a3', studentId: 'u3', universityName: 'Georgia Tech', major: 'CS', round: 'EA', result: 'Deferred', notificationDate: '2024-12-10' },
];

const MOCK_RECOMMENDATIONS: Recommendation[] = [
  { id: 'r1', studentId: 'u3', recommenderName: 'Ms. Sarah', role: 'Counselor', bragSheetStatus: 'Submitted', writingStatus: 'Submitted', content: 'https://docs.google.com/document/d/example' },
  { id: 'r2', studentId: 'u3', recommenderName: 'Mr. Li', role: 'Math Teacher', bragSheetStatus: 'Pending', writingStatus: 'NotStarted' },
];

const MOCK_FEEDBACKS: Feedback[] = [
  { 
    id: 'f1', 
    userId: 'u3', 
    schoolId: DEMO_SCHOOL_IDS.SH, 
    type: 'bug', 
    content: '上传文书的时候页面卡住了，无法提交。具体表现为点击按钮后一直在转圈，控制台显示 500 错误。我尝试了切换网络和浏览器，问题依然存在。附件中是我截取的报错画面，请尽快修复。', 
    images: ['https://picsum.photos/seed/bug1/800/600', 'https://picsum.photos/seed/bug2/800/600'],
    status: 'pending', 
    createdAt: '2024-03-10T14:30:00Z' 
  },
  { 
    id: 'f2', 
    userId: 'u2', 
    schoolId: DEMO_SCHOOL_IDS.SH, 
    type: 'suggestion', 
    content: '建议增加批量导出学生GPA的功能，现在只能一个一个看，非常影响工作效率。特别是到了申请季，我们需要频繁查看所有学生的成绩变化。', 
    status: 'pending', 
    createdAt: '2024-03-11T09:15:00Z' 
  },
  { 
    id: 'f3', 
    userId: 'u4', 
    schoolId: DEMO_SCHOOL_IDS.SH, 
    type: 'complaint', 
    content: '系统加载太慢了，尤其是下午的时候。', 
    status: 'resolved', 
    createdAt: '2024-03-08T16:00:00Z' 
  },
];

interface DataContextType {
  schools: School[];
  users: User[];
  applications: Application[];
  recommendations: Recommendation[];
  feedbacks: Feedback[];
  currentUser: User | null; // Can be null if not logged in
  isAuthenticated: boolean;
  currentViewRole: Role; 
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  addSchool: (school: School) => void;
  updateSchool: (id: string, updates: Partial<School>) => void;
  addUser: (user: User) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  switchViewRole: (role: Role) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  updateRecommendation: (id: string, updates: Partial<Recommendation>) => void;
  updateFeedback: (id: string, updates: Partial<Feedback>) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schools, setSchools] = useState<School[]>(MOCK_SCHOOLS);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [applications, setApplications] = useState<Application[]>(MOCK_APPLICATIONS);
  const [recommendations, setRecommendations] = useState<Recommendation[]>(MOCK_RECOMMENDATIONS);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(MOCK_FEEDBACKS);
  
  // Auth State
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentViewRole, setCurrentViewRole] = useState<Role>(Role.SUPER_ADMIN);

  // Derived currentUser:
  // If Super Admin is logged in, they can "simulate" other roles via currentViewRole.
  // If a normal user is logged in, their role is fixed.
  const currentUser = sessionUser ? sessionUser : null;

  const login = async (email: string): Promise<boolean> => {
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user) {
          setSessionUser(user);
          setIsAuthenticated(true);
          // Reset view role to the user's actual role upon login
          setCurrentViewRole(user.role);
          resolve(true);
        } else {
          resolve(false);
        }
      }, 800);
    });
  };

  const logout = () => {
    setSessionUser(null);
    setIsAuthenticated(false);
    setCurrentViewRole(Role.SUPER_ADMIN); // Reset default
  };

  const addSchool = (school: School) => setSchools([...schools, school]);
  const updateSchool = (id: string, updates: Partial<School>) => {
    setSchools(schools.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const addUser = (user: User) => setUsers([...users, user]);
  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers(users.map(u => u.id === id ? { ...u, ...updates } : u));
  };

  const switchViewRole = (role: Role) => {
    // Only allow role switching if the actual logged-in user is a Super Admin
    if (sessionUser?.role === Role.SUPER_ADMIN) {
      setCurrentViewRole(role);
    }
  };

  const updateApplication = (id: string, updates: Partial<Application>) => {
    setApplications(apps => apps.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const updateRecommendation = (id: string, updates: Partial<Recommendation>) => {
    setRecommendations(recs => recs.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const updateFeedback = (id: string, updates: Partial<Feedback>) => {
    setFeedbacks(fs => fs.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  return (
    <DataContext.Provider value={{ 
      schools, users, currentUser, isAuthenticated, currentViewRole, applications, recommendations, feedbacks,
      login, logout,
      addSchool, updateSchool, addUser, updateUser, switchViewRole,
      updateApplication, updateRecommendation, updateFeedback
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useStore must be used within DataProvider");
  return context;
};