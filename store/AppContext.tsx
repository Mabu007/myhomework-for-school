import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Assessment, Submission, ClassGroup } from '../types';
import { MOCK_USERS, MOCK_CLASSES, INITIAL_ASSESSMENTS, INITIAL_SUBMISSIONS } from '../constants';

interface AppState {
  currentUser: User | null;
  assessments: Assessment[];
  submissions: Submission[];
  classes: ClassGroup[];
  users: User[]; 
  login: (userId: string) => void;
  logout: () => void;
  addAssessment: (assessment: Assessment) => void;
  updateAssessment: (assessment: Assessment) => void;
  deleteAssessment: (assessmentId: string) => void;
  submitAssessment: (submission: Submission) => void;
  updateSubmission: (submission: Submission) => void;
  // Router State
  currentPath: string;
  navigate: (path: string) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

const STORAGE_KEYS = {
  ASSESSMENTS: 'myhomework_data_assessments',
  SUBMISSIONS: 'myhomework_data_submissions',
  USER_ID: 'myhomework_session_user_id'
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial state from LocalStorage or fall back to constants
  const [assessments, setAssessments] = useState<Assessment[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ASSESSMENTS);
      return stored ? JSON.parse(stored) : INITIAL_ASSESSMENTS;
    } catch (e) {
      console.error("Failed to load assessments from storage", e);
      return INITIAL_ASSESSMENTS;
    }
  });

  const [submissions, setSubmissions] = useState<Submission[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
      return stored ? JSON.parse(stored) : INITIAL_SUBMISSIONS;
    } catch (e) {
      console.error("Failed to load submissions from storage", e);
      return INITIAL_SUBMISSIONS;
    }
  });

  // Mock users/classes are static for the demo, so we don't need to persist them in LS
  // unless we were creating new users dynamically.
  const [classes] = useState<ClassGroup[]>(MOCK_CLASSES);
  const [users] = useState<User[]>(MOCK_USERS);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const storedId = localStorage.getItem(STORAGE_KEYS.USER_ID);
      if (storedId) {
        return MOCK_USERS.find(u => u.id === storedId) || null;
      }
      return null;
    } catch (e) {
      return null;
    }
  });
  
  // Router Logic
  const [currentPath, setCurrentPath] = useState(window.location.hash.slice(1) || '/');

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ASSESSMENTS, JSON.stringify(assessments));
  }, [assessments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions));
  }, [submissions]);

  // Router Event Listener
  useEffect(() => {
    const handleHashChange = () => {
      let path = window.location.hash.slice(1);
      if (!path) path = '/';
      setCurrentPath(path);
    };
    
    // Ensure hash exists
    if (!window.location.hash) window.location.hash = '/';
    
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path: string) => {
    window.location.hash = path;
  };

  const login = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem(STORAGE_KEYS.USER_ID, userId);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.USER_ID);
    navigate('/auth');
  };

  const addAssessment = (assessment: Assessment) => {
    setAssessments(prev => [...prev, assessment]);
  };

  const updateAssessment = (assessment: Assessment) => {
    setAssessments(prev => prev.map(a => a.id === assessment.id ? assessment : a));
  };

  const deleteAssessment = (assessmentId: string) => {
    setAssessments(prev => prev.filter(a => a.id !== assessmentId));
    // Optionally delete associated submissions
    setSubmissions(prev => prev.filter(s => s.assessmentId !== assessmentId));
  };

  const submitAssessment = (submission: Submission) => {
    setSubmissions(prev => {
      // replace if exists (e.g. update during grading), else add
      const idx = prev.findIndex(s => s.id === submission.id);
      if (idx >= 0) {
        const newSubmissions = [...prev];
        newSubmissions[idx] = submission;
        return newSubmissions;
      }
      return [...prev, submission];
    });
  };
  
  const updateSubmission = submitAssessment; // Alias for clarity

  return (
    <AppContext.Provider value={{ 
      currentUser, 
      assessments, 
      submissions, 
      classes, 
      users,
      login, 
      logout,
      addAssessment,
      updateAssessment,
      deleteAssessment,
      submitAssessment,
      updateSubmission,
      currentPath,
      navigate
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};