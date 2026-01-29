import React from 'react';
import { AppProvider, useApp } from './store/AppContext';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ParentDashboard from './pages/ParentDashboard';
import AssessmentEditor from './pages/AssessmentEditor';
import AssessmentRunner from './pages/AssessmentRunner';
import ResultsView from './pages/ResultsView';

const RoleBasedDashboard = () => {
  const { currentUser } = useApp();
  
  // Note: Redirect to auth is handled in AppRoutes now
  if (!currentUser) return null;
  
  if (currentUser.role === 'TEACHER') return <TeacherDashboard />;
  if (currentUser.role === 'STUDENT') return <StudentDashboard />;
  if (currentUser.role === 'PARENT') return <ParentDashboard />;
  
  return <div>Unknown Role</div>;
};

const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useApp();
  if (!currentUser) return <Auth />;
  return <Layout>{children}</Layout>;
};

const AppRoutes = () => {
  const { currentPath } = useApp();

  if (currentPath === '/auth') {
    return <Auth />;
  }

  if (currentPath === '/') {
    return (
      <ProtectedLayout>
        <RoleBasedDashboard />
      </ProtectedLayout>
    );
  }

  if (currentPath === '/create') {
    return (
      <ProtectedLayout>
        <AssessmentEditor />
      </ProtectedLayout>
    );
  }

  // Handle dynamic routes manually
  if (currentPath.startsWith('/edit/')) {
    return (
      <ProtectedLayout>
        <AssessmentEditor />
      </ProtectedLayout>
    );
  }

  if (currentPath.startsWith('/take/')) {
    return (
      <ProtectedLayout>
        <AssessmentRunner />
      </ProtectedLayout>
    );
  }

  if (currentPath.startsWith('/result/')) {
    return (
      <ProtectedLayout>
        <ResultsView />
      </ProtectedLayout>
    );
  }

  // Default fallback
  return <Auth />;
};

const App = () => {
  return (
    <AppProvider>
        <AppRoutes />
    </AppProvider>
  );
};

export default App;