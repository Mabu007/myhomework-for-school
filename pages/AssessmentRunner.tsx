import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { AssessmentType, QuestionType, Submission } from '../types';
import { Button, Card, TextArea, Badge } from '../components/ui/Common';
import { gradeAnswerAI, getTutorHelp } from '../services/geminiService';
import { Bot, HelpCircle, AlertCircle } from 'lucide-react';

const AssessmentRunner = () => {
  const { assessments, currentUser, submitAssessment, navigate, currentPath } = useApp();
  
  // Extract ID: /take/:id
  const id = currentPath.split('/take/')[1];
  
  const assessment = assessments.find(a => a.id === id);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Tutor State
  const [showTutor, setShowTutor] = useState(false);
  const [tutorMessage, setTutorMessage] = useState('');
  const [isTutorLoading, setIsTutorLoading] = useState(false);

  if (!assessment || !currentUser) return <div>Not Found</div>;

  const currentQuestion = assessment.questions[currentQuestionIdx];
  const isPrepExam = assessment.type === AssessmentType.PREP_EXAM;
  const isLastQuestion = currentQuestionIdx === assessment.questions.length - 1;

  const handleAnswer = (val: string) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: val }));
  };

  const handleTutor = async () => {
    setIsTutorLoading(true);
    setTutorMessage('');
    try {
      const hint = await getTutorHelp(currentQuestion.text, []);
      setTutorMessage(hint);
    } finally {
      setIsTutorLoading(false);
    }
  };

  const finishAssessment = async () => {
    setIsSubmitting(true);
    
    // Create preliminary submission object
    const submissionId = crypto.randomUUID();
    const newSubmission: Submission = {
      id: submissionId,
      assessmentId: assessment.id,
      studentId: currentUser.id,
      submittedAt: Date.now(),
      status: 'PENDING',
      answers: assessment.questions.map(q => ({
        questionId: q.id,
        value: answers[q.id] || '',
        score: 0 // Will be updated by AI
      }))
    };

    // Trigger AI Grading for each question
    // In a real app, this happens server-side via queue.
    // Here we await it client side for the demo effect.
    
    const gradedAnswers = await Promise.all(newSubmission.answers.map(async (ans) => {
        const question = assessment.questions.find(q => q.id === ans.questionId)!;
        
        // Simple auto-grading for MCQ
        if (question.type === QuestionType.MULTIPLE_CHOICE) {
            const isCorrect = ans.value === question.correctAnswer;
            return {
                ...ans,
                score: isCorrect ? question.points : 0,
                feedback: isCorrect ? 'Correct!' : `Incorrect. The correct answer was ${question.correctAnswer}.`
            };
        }
        
        // AI Grading for text answers
        const aiResult = await gradeAnswerAI(question, ans.value);
        return {
            ...ans,
            score: aiResult.score,
            feedback: aiResult.feedback
        };
    }));

    const totalScore = gradedAnswers.reduce((sum, a) => sum + (a.score || 0), 0);
    
    submitAssessment({
        ...newSubmission,
        answers: gradedAnswers,
        status: 'GRADED',
        totalScore
    });

    navigate(`/result/${submissionId}`);
  };

  return (
    <div className="max-w-3xl mx-auto pb-20">
      <div className="mb-6 flex justify-between items-center">
         <div>
            <h1 className="text-xl font-bold text-slate-900">{assessment.title}</h1>
            <p className="text-sm text-slate-500">Question {currentQuestionIdx + 1} of {assessment.questions.length}</p>
         </div>
         {assessment.timeLimitMinutes && assessment.timeLimitMinutes > 0 && (
             <Badge variant="warning">Time Limit: {assessment.timeLimitMinutes}m</Badge>
         )}
      </div>

      <Card className="p-8 min-h-[400px] flex flex-col">
         <h2 className="text-lg font-medium text-slate-900 mb-6">{currentQuestion.text}</h2>

         <div className="flex-grow">
            {currentQuestion.type === QuestionType.MULTIPLE_CHOICE ? (
                <div className="space-y-3">
                    {currentQuestion.options?.map(opt => (
                        <button
                          key={opt}
                          onClick={() => handleAnswer(opt)}
                          className={`w-full text-left p-4 rounded-lg border transition-all ${
                              answers[currentQuestion.id] === opt 
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-900' 
                              : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                          }`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            ) : (
                <TextArea 
                   placeholder="Type your answer here..."
                   className="h-48 text-lg"
                   value={answers[currentQuestion.id] || ''}
                   onChange={e => handleAnswer(e.target.value)}
                />
            )}
         </div>

         {/* Tutor Section */}
         {!isPrepExam && (
             <div className="mt-8 pt-6 border-t border-slate-100">
                {!showTutor ? (
                    <button 
                        onClick={() => setShowTutor(true)}
                        className="flex items-center text-sm text-indigo-600 hover:text-indigo-800"
                    >
                        <Bot className="w-4 h-4 mr-2" /> Stuck? Ask AI Tutor
                    </button>
                ) : (
                    <div className="bg-indigo-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Bot className="w-5 h-5 text-indigo-600" />
                            <span className="font-semibold text-sm text-indigo-900">AI Tutor</span>
                        </div>
                        {tutorMessage ? (
                            <p className="text-sm text-slate-700 animate-in fade-in">{tutorMessage}</p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <p className="text-sm text-slate-600">I can give you a hint without revealing the answer.</p>
                                <Button size="sm" variant="secondary" onClick={handleTutor} isLoading={isTutorLoading}>
                                    Get Hint
                                </Button>
                            </div>
                        )}
                    </div>
                )}
             </div>
         )}
      </Card>

      <div className="mt-8 flex justify-between">
         <Button 
            variant="outline" 
            disabled={currentQuestionIdx === 0}
            onClick={() => setCurrentQuestionIdx(prev => prev - 1)}
         >
            Previous
         </Button>

         {isLastQuestion ? (
             <Button onClick={finishAssessment} isLoading={isSubmitting} disabled={Object.keys(answers).length < assessment.questions.length}>
                 Submit Assessment
             </Button>
         ) : (
             <Button onClick={() => setCurrentQuestionIdx(prev => prev + 1)}>
                 Next Question
             </Button>
         )}
      </div>
    </div>
  );
};

export default AssessmentRunner;