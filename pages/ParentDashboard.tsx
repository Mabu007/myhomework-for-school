import React from 'react';
import { useApp } from '../store/AppContext';
import { Card, Badge, Button } from '../components/ui/Common';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, Tooltip } from 'recharts';
import { User, CheckCircle, AlertCircle, FileText } from 'lucide-react';

const ParentDashboard = () => {
  const { submissions, assessments, currentUser } = useApp();

  // Mock child data (in a real app, this comes from currentUser.childIds)
  const childName = "Alice Student"; 

  // Derived metrics
  const completed = submissions.length;
  const pending = assessments.length - completed;
  const avgScore = submissions.length > 0 
    ? Math.round(submissions.reduce((a, b) => a + (b.totalScore || 0), 0) / submissions.length)
    : 0;

  const chartData = [
    { name: 'Completed', value: completed, color: '#10b981' }, // emerald-500
    { name: 'Pending', value: pending, color: '#f59e0b' },     // amber-500
  ];

  const recentGrades = submissions.map(s => {
      const assess = assessments.find(a => a.id === s.assessmentId);
      return {
          title: assess?.title || 'Unknown',
          score: s.totalScore || 0,
          date: new Date(s.submittedAt).toLocaleDateString()
      }
  }).slice(0, 5);

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700">
            <User className="w-6 h-6" />
        </div>
        <div>
            <h1 className="text-2xl font-bold text-slate-900">Parent Dashboard</h1>
            <p className="text-slate-500">Viewing progress for <span className="font-semibold text-indigo-600">{childName}</span></p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <Card className="p-6 flex items-center justify-between">
            <div>
                <p className="text-sm text-slate-500 mb-1">Overall Average</p>
                <p className="text-3xl font-extrabold text-slate-900">{avgScore}%</p>
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${avgScore > 70 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                {avgScore > 70 ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
            </div>
         </Card>
         <Card className="p-6 flex items-center justify-between">
            <div>
                <p className="text-sm text-slate-500 mb-1">Assignments Done</p>
                <p className="text-3xl font-extrabold text-slate-900">{completed} <span className="text-sm text-slate-400 font-normal">/ {assessments.length}</span></p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <FileText className="w-6 h-6" />
            </div>
         </Card>
      </div>

      {/* Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Homework Status</h3>
              <div className="h-[250px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie 
                            data={chartData} 
                            innerRadius={60} 
                            outerRadius={80} 
                            paddingAngle={5} 
                            dataKey="value"
                          >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                      </PieChart>
                  </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                  {chartData.map(d => (
                      <div key={d.name} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{backgroundColor: d.color}}></div>
                          <span className="text-sm text-slate-600">{d.name}</span>
                      </div>
                  ))}
              </div>
          </Card>

          <Card className="p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Grades</h3>
              <div className="space-y-4">
                  {recentGrades.length === 0 ? (
                      <p className="text-slate-500 italic">No grades recorded yet.</p>
                  ) : recentGrades.map((g, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                          <div>
                              <p className="font-medium text-slate-900">{g.title}</p>
                              <p className="text-xs text-slate-500">{g.date}</p>
                          </div>
                          <Badge variant={g.score >= 80 ? 'success' : g.score >= 60 ? 'warning' : 'gray'}>
                              {g.score}%
                          </Badge>
                      </div>
                  ))}
              </div>
          </Card>
      </div>
    </div>
  );
};

export default ParentDashboard;