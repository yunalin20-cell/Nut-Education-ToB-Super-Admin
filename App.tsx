import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Tenants } from './pages/Tenants';
import { Teachers } from './pages/Teachers';
import { Students } from './pages/Students';
import { StudentDetail } from './pages/StudentDetail';
import { Feedbacks } from './pages/Feedbacks';
import { DataProvider, useStore } from './store';
import { Role } from './types';

// Protected Route Wrapper to handle auth and role access
const ProtectedRoute: React.FC<{ children?: React.ReactNode, requiredRole?: Role }> = ({ children, requiredRole }) => {
  const { currentViewRole, isAuthenticated } = useStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && currentViewRole !== requiredRole) {
    return <Navigate to="/" replace />;
  }
  
  return children ? <>{children}</> : <Outlet />;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useStore();

  return (
    <Routes>
      <Route 
        path="/login" 
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} 
      />
      
      {/* Protected Routes wrapped in Layout */}
      <Route element={
        <ProtectedRoute>
          <Layout>
            <Outlet />
          </Layout>
        </ProtectedRoute>
      }>
        <Route path="/" element={<Dashboard />} />
        <Route 
          path="/tenants" 
          element={
            <ProtectedRoute requiredRole={Role.SUPER_ADMIN}>
              <Tenants />
            </ProtectedRoute>
          } 
        />
        <Route path="/teachers" element={<Teachers />} />
        <Route path="/students" element={<Students />} />
        <Route path="/students/:id" element={<StudentDetail />} />
        <Route 
          path="/feedbacks" 
          element={
            <ProtectedRoute requiredRole={Role.SUPER_ADMIN}>
              <Feedbacks />
            </ProtectedRoute>
          } 
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <DataProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </DataProvider>
  );
};

export default App;