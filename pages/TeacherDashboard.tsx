import React from 'react';
import { useApp } from '../store/AppContext';
import { Card, Button, Badge } from '../components/ui/Common';
import { Plus, Users, FileText, TrendingUp, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const TeacherDashboard = () => {
  const { assessments, submissions, classes, deleteAssessment, navigate } = useApp();

  // Mock analytics data
  const data = [
    { name: 'Mon', score: 65 },
    { name: 'Tue', score: 72 },
    { name: 'Wed', score: 78 },
    { name: 'Thu', score: 85 },
    { name: 'Fri', score: 82 },
  ];

  const recentAssessments = [...assessments].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
           <p className="text-slate-500">Welcome back, Ms. Johnson</p>
        </div>
        <Button onClick={() => navigate('/create')}>
             <Plus className="w-4 h-4 mr-2" /> Create Assessment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                    <FileText className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-slate-500">Active Assessments</p>
                    <p className="text-2xl font-bold text-slate-900">{assessments.length}</p>
                </div>
            </div>
        </Card>
        <Card className="p-6">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                    <Users className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-slate-500">Students Enrolled</p>
                    <p className="text-2xl font-bold text-slate-900">24</p>
                </div>
            </div>
        </Card>
        <Card className="p-6">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                    <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-slate-500">Class Average</p>
                    <p className="text-2xl font-bold text-slate-900">78%</p>
                </div>
            </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
               <h3 className="text-lg font-bold text-slate-900 mb-6">Class Performance Trend</h3>
               <div className="h-[300px] w-full min-h-[300px]">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <Tooltip />
                        <Area type="monotone" dataKey="score" stroke="#4f46e5" fillOpacity={1} fill="url(#colorScore)" />
                    </AreaChart>
                 </ResponsiveContainer>
               </div>
            </Card>

            <div>
                <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Assessments</h3>
                <div className="space-y-4">
                    {recentAssessments.map(a => (
                        <Card key={a.id} className="p-4 flex items-center justify-between group hover:border-indigo-300 transition-colors">
                            <div className="flex-grow">
                                <h4 className="font-semibold text-slate-900">{a.title}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                    <Badge variant="gray">{a.type}</Badge>
                                    <span className="text-xs text-slate-500">Due in 2 days</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-slate-400 mr-2">{submissions.filter(s => s.assessmentId === a.id).length} Submitted</span>
                                
                                <button 
                                  onClick={() => navigate(`/edit/${a.id}`)}
                                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                                  title="Edit"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                
                                <button 
                                  onClick={() => {
                                    if(confirm('Are you sure you want to delete this assessment?')) {
                                      deleteAssessment(a.id);
                                    }
                                  }}
                                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
         </div>
         
         <div className="space-y-6">
             <Card className="p-6">
                 <h3 className="text-lg font-bold text-slate-900 mb-4">Needs Attention</h3>
                 <ul className="space-y-4">
                     <li className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-xs">AS</div>
                         <div>
                             <p className="text-sm font-medium text-slate-900">Alice Student</p>
                             <p className="text-xs text-slate-500">Scored 45% on Physics Quiz</p>
                         </div>
                     </li>
                     <li className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold text-xs">BS</div>
                         <div>
                             <p className="text-sm font-medium text-slate-900">Bob Scholar</p>
                             <p className="text-xs text-slate-500">Late submission for English</p>
                         </div>
                     </li>
                 </ul>
             </Card>
             
             <Card className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white p-6">
                 <h3 className="font-bold mb-2">AI Insights</h3>
                 <p className="text-sm text-indigo-100 mb-4">
                     Analysis shows 40% of students struggled with "Thermodynamics" this week. Consider a review session.
                 </p>
                 <Button size="sm" className="bg-white text-indigo-700 hover:bg-indigo-50 border-none w-full">
                     Generate Review Quiz
                 </Button>
             </Card>
         </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;