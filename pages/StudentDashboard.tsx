import React from 'react';
import { useApp } from '../store/AppContext';
import { Card, Badge, Button } from '../components/ui/Common';
import { Clock, CheckCircle, ArrowRight, Play } from 'lucide-react';
import { Assessment, Submission } from '../types';

const StudentDashboard = () => {
  const { assessments, submissions, currentUser, navigate } = useApp();

  const getStatus = (assessmentId: string) => {
    const sub = submissions.find(s => s.assessmentId === assessmentId && s.studentId === currentUser?.id);
    if (!sub) return 'TODO';
    return sub.status; // PENDING or GRADED
  };

  const myAssessments = assessments.filter(a => a.classId === currentUser?.classIds?.[0]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Assignments</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {myAssessments.map(a => {
           const status = getStatus(a.id);
           const isDone = status !== 'TODO';
           const submission = submissions.find(s => s.assessmentId === a.id && s.studentId === currentUser?.id);

           return (
             <Card key={a.id} className="flex flex-col h-full">
               <div className="p-5 flex-grow">
                 <div className="flex justify-between items-start mb-3">
                   <Badge variant={a.type === 'PREP_EXAM' ? 'warning' : 'info'}>
                     {a.type.replace('_', ' ')}
                   </Badge>
                   {isDone && (
                      <Badge variant="success">Completed</Badge>
                   )}
                 </div>
                 <h3 className="text-lg font-bold text-slate-900 mb-1">{a.title}</h3>
                 <p className="text-sm text-slate-500 mb-4">{a.description}</p>
                 
                 <div className="flex items-center text-xs text-slate-400 gap-4">
                   <div className="flex items-center">
                     <Clock className="w-3 h-3 mr-1" />
                     {a.timeLimitMinutes ? `${a.timeLimitMinutes}m` : 'No Limit'}
                   </div>
                   <div>
                     {a.questions.length} Questions
                   </div>
                 </div>
               </div>
               
               <div className="p-4 bg-slate-50 border-t border-slate-100 mt-auto">
                 {isDone ? (
                   <button onClick={() => navigate(`/result/${submission?.id}`)} className="w-full">
                      <Button variant="outline" className="w-full">
                        View Results <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                   </button>
                 ) : (
                   <button onClick={() => navigate(`/take/${a.id}`)} className="w-full">
                      <Button className="w-full">
                        Start Now <Play className="w-4 h-4 ml-2" />
                      </Button>
                   </button>
                 )}
               </div>
             </Card>
           );
        })}
      </div>
    </div>
  );
};

export default StudentDashboard;