import React from 'react';
import { useApp } from '../store/AppContext';
import { LogOut, User as UserIcon, BookOpen, BarChart2 } from 'lucide-react';
import GlobalTutor from './GlobalTutor';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout, currentPath, navigate } = useApp();

  if (!currentUser) {
    return <div className="min-h-screen bg-slate-50 flex flex-col justify-center">{children}</div>;
  }

  const isTeacher = currentUser.role === 'TEACHER';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BookOpen className="text-white w-5 h-5" />
            </div>
            <button onClick={() => navigate('/')} className="text-xl font-bold text-slate-800 hidden sm:block">MyHomeWork</button>
          </div>

          <nav className="flex items-center gap-4">
             {/* Role Based Navigation */}
             <button 
                onClick={() => navigate('/')}
                className={`text-sm font-medium ${currentPath === '/' ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Dashboard
             </button>
             
             {isTeacher && (
               <button 
                 onClick={() => navigate('/create')}
                 className={`text-sm font-medium ${currentPath === '/create' ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
               >
                 Create
               </button>
             )}

             <div className="h-6 w-px bg-slate-200 mx-2"></div>

             <div className="flex items-center gap-3">
               <div className="flex flex-col items-end">
                 <span className="text-xs font-semibold text-slate-700">{currentUser.name}</span>
                 <span className="text-[10px] uppercase tracking-wider text-slate-500">{currentUser.role}</span>
               </div>
               <button 
                onClick={logout}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                title="Logout"
               >
                 <LogOut className="w-5 h-5" />
               </button>
             </div>
          </nav>
        </div>
      </header>

      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative">
        {children}
      </main>
      
      {/* Floating AI Tutor */}
      <GlobalTutor />
    </div>
  );
};

export default Layout;