import React from 'react';
import { useApp } from '../store/AppContext';
import { Card, Badge, Button } from '../components/ui/Common';
import { CheckCircle, XCircle, ArrowLeft } from 'lucide-react';

const ResultsView = () => {
  const { submissions, assessments, currentPath, navigate } = useApp();
  
  // Extract ID: /result/:id
  const id = currentPath.split('/result/')[1];

  const submission = submissions.find(s => s.id === id);
  if (!submission) return <div>Submission not found</div>;

  const assessment = assessments.find(a => a.id === submission.assessmentId);
  if (!assessment) return <div>Assessment not found</div>;

  const maxScore = assessment.questions.reduce((sum, q) => sum + q.points, 0);
  const score = submission.totalScore || 0;
  const percentage = Math.round((score / maxScore) * 100);

  return (
    <div className="pb-20">
      <div className="mb-6">
        <button onClick={() => navigate('/')} className="text-sm text-slate-500 hover:text-indigo-600 flex items-center mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </button>
        <h1 className="text-2xl font-bold text-slate-900">{assessment.title} - Results</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         <Card className="p-6 text-center border-t-4 border-t-indigo-500">
             <p className="text-sm text-slate-500 uppercase tracking-wide">Total Score</p>
             <p className="text-4xl font-extrabold text-indigo-600 mt-2">{score} <span className="text-lg text-slate-400">/ {maxScore}</span></p>
         </Card>
         <Card className="p-6 text-center border-t-4 border-t-teal-500">
             <p className="text-sm text-slate-500 uppercase tracking-wide">Grade</p>
             <p className="text-4xl font-extrabold text-teal-600 mt-2">{percentage}%</p>
         </Card>
         <Card className="p-6 text-center border-t-4 border-t-purple-500">
             <p className="text-sm text-slate-500 uppercase tracking-wide">Status</p>
             <div className="mt-3">
                 <Badge variant="success">Graded by AI</Badge>
             </div>
         </Card>
      </div>

      <div className="space-y-6">
        <h2 className="text-lg font-semibold text-slate-800">Detailed Feedback</h2>
        
        {assessment.questions.map((q, idx) => {
            const answer = submission.answers.find(a => a.questionId === q.id);
            const isCorrect = answer?.score === q.points;
            
            return (
                <Card key={q.id} className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="mt-1">
                            {isCorrect ? (
                                <CheckCircle className="w-6 h-6 text-green-500" />
                            ) : (
                                <XCircle className="w-6 h-6 text-red-500" />
                            )}
                        </div>
                        <div className="flex-grow">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-medium text-slate-900">Question {idx + 1}</h3>
                                <span className="text-sm font-semibold text-slate-600">
                                    {answer?.score} / {q.points} pts
                                </span>
                            </div>
                            <p className="text-slate-800 mb-4 text-lg">{q.text}</p>
                            
                            <div className="bg-slate-50 p-4 rounded-lg mb-4">
                                <p className="text-xs text-slate-500 uppercase mb-1">Your Answer</p>
                                <p className="text-slate-700">{answer?.value || 'No answer'}</p>
                            </div>

                            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                                <p className="text-xs text-indigo-600 font-bold uppercase mb-1 flex items-center gap-1">
                                    AI Feedback
                                </p>
                                <p className="text-indigo-900 text-sm leading-relaxed">
                                    {answer?.feedback || 'No feedback available.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </Card>
            );
        })}
      </div>
    </div>
  );
};

export default ResultsView;