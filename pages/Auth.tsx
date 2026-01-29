import React, { useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { Card, Button } from '../components/ui/Common';
import { User, UserRole } from '../types';
import { GraduationCap, School, Users } from 'lucide-react';

const Auth = () => {
  const { users, login, currentUser, navigate } = useApp();

  useEffect(() => {
    if (currentUser) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  const getIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.TEACHER: return <School className="w-8 h-8 mb-2 text-indigo-600" />;
      case UserRole.STUDENT: return <GraduationCap className="w-8 h-8 mb-2 text-teal-600" />;
      case UserRole.PARENT: return <Users className="w-8 h-8 mb-2 text-amber-600" />;
    }
  };

  return (
    <div className="max-w-md mx-auto w-full px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-2">MyHomeWork</h1>
        <p className="text-slate-600">Select a persona to explore the platform.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {users.map((user) => (
          <Card 
            key={user.id} 
            className="p-6 cursor-pointer hover:border-indigo-500 transition-all hover:shadow-md group"
            onClick={() => login(user.id)}
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-slate-50 group-hover:bg-indigo-50 transition-colors">
                {getIcon(user.role)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{user.name}</h3>
                <p className="text-sm text-slate-500 capitalize">{user.role.toLowerCase()}</p>
              </div>
              <div className="ml-auto">
                 <Button variant="outline" size="sm">Login</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      <div className="mt-8 text-center text-xs text-slate-400">
        <p>Demo Mode: No password required.</p>
      </div>
    </div>
  );
};

export default Auth;