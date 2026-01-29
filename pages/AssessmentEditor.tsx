import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { AssessmentType, Question, QuestionType } from '../types';
import { Button, Input, TextArea, Card, Badge } from '../components/ui/Common';
import { generateQuestionsAI, generateAnswerAI } from '../services/geminiService';
import { Plus, Sparkles, Trash2, Save, ArrowLeft, Wand2, BookOpen, Clock, Zap, CornerDownLeft } from 'lucide-react';

const AssessmentEditor = () => {
  const { currentUser, addAssessment, updateAssessment, deleteAssessment, assessments, navigate, currentPath } = useApp();
  
  // Extract ID from path: /edit/:id
  const id = currentPath.startsWith('/edit/') ? currentPath.split('/edit/')[1] : undefined;
  
  // State for Flow Control
  const [step, setStep] = useState<'select-type' | 'edit'>('select-type');

  // Assessment Data
  const [title, setTitle] = useState('');
  const [type, setType] = useState<AssessmentType>(AssessmentType.QUIZ);
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  
  // UI States
  const [quickAddText, setQuickAddText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnswerLoading, setIsAnswerLoading] = useState<string | null>(null); // holds question ID

  // Load existing data if editing
  useEffect(() => {
    if (id) {
      const existing = assessments.find(a => a.id === id);
      if (existing) {
        setTitle(existing.title);
        setType(existing.type);
        setQuestions(existing.questions);
        setStep('edit');
        if (existing.description?.startsWith("Topic: ")) {
          setTopic(existing.description.replace("Topic: ", ""));
        }
      }
    }
  }, [id, assessments]);

  const handleTypeSelect = (selectedType: AssessmentType) => {
    setType(selectedType);
    setStep('edit');
    // Default titles based on type
    if (selectedType === AssessmentType.QUIZ) setTitle("New Quiz");
    if (selectedType === AssessmentType.ASSIGNMENT) setTitle("New Assignment");
    if (selectedType === AssessmentType.PREP_EXAM) setTitle("Exam Prep");
  };

  const addQuestion = () => {
    if (quickAddText.trim()) {
      const newQ: Question = {
        id: crypto.randomUUID(),
        text: quickAddText,
        type: type === AssessmentType.QUIZ ? QuestionType.MULTIPLE_CHOICE : QuestionType.SHORT_ANSWER,
        points: 10,
        options: type === AssessmentType.QUIZ ? ['Option 1', 'Option 2', 'Option 3', 'Option 4'] : undefined
      };
      setQuestions([...questions, newQ]);
      setQuickAddText('');
    }
  };

  const handleQuickAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      addQuestion();
    }
  };

  const handleGenerateAI = async () => {
    if (!topic) return;
    setIsGenerating(true);
    try {
      const newQuestions = await generateQuestionsAI(topic, 3, 'Grade 10', 
        type === AssessmentType.QUIZ ? QuestionType.MULTIPLE_CHOICE : QuestionType.SHORT_ANSWER
      ) as Question[];
      setQuestions([...questions, ...newQuestions]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateAnswer = async (qId: string) => {
    const question = questions.find(q => q.id === qId);
    if (!question) return;

    setIsAnswerLoading(qId);
    try {
      const aiResponse = await generateAnswerAI(question.text, question.type);
      
      const updatedQuestions = questions.map(q => {
        if (q.id === qId) {
          return {
            ...q,
            correctAnswer: aiResponse.correctAnswer,
            options: aiResponse.options || q.options,
            rubric: aiResponse.rubric
          };
        }
        return q;
      });
      setQuestions(updatedQuestions);
    } finally {
      setIsAnswerLoading(null);
    }
  };

  const handleSave = () => {
    if (!title || questions.length === 0) return;
    
    const assessmentData = {
      id: id || crypto.randomUUID(),
      title,
      description: `Topic: ${topic || 'General Assessment'}`,
      type,
      questions,
      classId: 'c1',
      teacherId: currentUser?.id || '',
      createdAt: id ? (assessments.find(a => a.id === id)?.createdAt || Date.now()) : Date.now(),
      dueDate: Date.now() + 86400000 * 7,
      timeLimitMinutes: type === AssessmentType.PREP_EXAM ? 60 : 0
    };

    if (id) {
      updateAssessment(assessmentData);
    } else {
      addAssessment(assessmentData);
    }
    navigate('/');
  };

  const handleDelete = () => {
    if (id && confirm('Are you sure you want to delete this assessment? This action cannot be undone.')) {
      deleteAssessment(id);
      navigate('/');
    }
  };

  // --- VIEW 1: SELECTION SCREEN ---
  if (step === 'select-type' && !id) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <h1 className="text-3xl font-extrabold text-slate-900 text-center mb-2">What are we creating today?</h1>
        <p className="text-slate-500 text-center mb-10">Select an experience to get started.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button onClick={() => handleTypeSelect(AssessmentType.QUIZ)} className="group text-left">
            <Card className="h-full p-6 border-2 border-transparent hover:border-indigo-500 transition-all hover:shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
               <Zap className="w-10 h-10 text-indigo-600 mb-4 relative z-10" />
               <h3 className="text-xl font-bold text-slate-900 mb-2 relative z-10">Quiz</h3>
               <p className="text-sm text-slate-500 relative z-10">Fast-paced, dopamine-heavy checks for understanding. Best for in-class engagement.</p>
            </Card>
          </button>

          <button onClick={() => handleTypeSelect(AssessmentType.ASSIGNMENT)} className="group text-left">
            <Card className="h-full p-6 border-2 border-transparent hover:border-teal-500 transition-all hover:shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-24 h-24 bg-teal-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
               <BookOpen className="w-10 h-10 text-teal-600 mb-4 relative z-10" />
               <h3 className="text-xl font-bold text-slate-900 mb-2 relative z-10">Homework</h3>
               <p className="text-sm text-slate-500 relative z-10">Deep practice. Students can retry questions and get AI hints to master concepts.</p>
            </Card>
          </button>

          <button onClick={() => handleTypeSelect(AssessmentType.PREP_EXAM)} className="group text-left">
            <Card className="h-full p-6 border-2 border-transparent hover:border-purple-500 transition-all hover:shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
               <Clock className="w-10 h-10 text-purple-600 mb-4 relative z-10" />
               <h3 className="text-xl font-bold text-slate-900 mb-2 relative z-10">Exam Prep</h3>
               <p className="text-sm text-slate-500 relative z-10">Simulated conditions. Timed, secure, and rigorous. Perfect for mock tests.</p>
            </Card>
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW 2: EDITOR ---
  const themeColor = 
    type === AssessmentType.QUIZ ? 'indigo' : 
    type === AssessmentType.ASSIGNMENT ? 'teal' : 'purple';

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className={`bg-white border-b border-slate-200 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-4 sticky top-16 z-40 shadow-sm`}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
           <div className="flex items-center gap-3 w-full sm:w-auto">
             {!id && (
               <Button variant="ghost" size="sm" onClick={() => setStep('select-type')}>
                 <ArrowLeft className="w-4 h-4" />
               </Button>
             )}
             {id && (
               <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
                 <ArrowLeft className="w-4 h-4" />
               </Button>
             )}
             <div className="flex-grow">
               <input 
                 className="text-xl font-bold text-slate-900 border-none focus:ring-0 p-0 placeholder:text-slate-300 w-full" 
                 value={title}
                 onChange={e => setTitle(e.target.value)}
                 placeholder="Untitled Assessment"
               />
               <div className="flex items-center gap-2 mt-1">
                 <Badge variant={type === AssessmentType.PREP_EXAM ? 'warning' : 'info'}>{type}</Badge>
                 <span className="text-xs text-slate-400">{questions.length} Questions • {questions.reduce((a,b)=>a+b.points,0)} Pts</span>
               </div>
             </div>
           </div>
           
           <div className="flex gap-2">
             {id && (
                <Button variant="danger" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
             )}
             <Button onClick={handleSave} disabled={questions.length === 0} className={`shadow-lg bg-${themeColor}-600 hover:bg-${themeColor}-700`}>
               <Save className="w-4 h-4 mr-2" /> {id ? 'Update' : 'Publish'}
             </Button>
           </div>
        </div>
      </div>

      {/* Quick Add Bar */}
      <div className="max-w-3xl mx-auto">
        <Card className="p-2 mb-8 shadow-md border-2 border-slate-100 focus-within:border-indigo-500 transition-colors flex items-center gap-2">
            <div className="p-2 bg-slate-100 rounded-lg text-slate-400">
               <Plus className="w-5 h-5" />
            </div>
            <input 
              className="flex-grow h-10 text-lg outline-none bg-transparent placeholder:text-slate-400"
              placeholder="Type a question..."
              value={quickAddText}
              onChange={e => setQuickAddText(e.target.value)}
              onKeyDown={handleQuickAdd}
            />
            
            {/* Explicit Add Button */}
            <Button size="sm" variant="secondary" onClick={addQuestion} disabled={!quickAddText.trim()}>
                <CornerDownLeft className="w-4 h-4 mr-1" /> Add
            </Button>
            
            <div className="h-8 w-px bg-slate-200 mx-2"></div>
            <Button variant="ghost" size="sm" onClick={() => setIsGenerating(!isGenerating)}>
               <Sparkles className={`w-4 h-4 ${isGenerating ? 'text-indigo-600' : 'text-slate-400'}`} />
            </Button>
        </Card>

        {isGenerating && (
             <div className="mb-8 p-4 bg-indigo-50 rounded-xl border border-indigo-100 animate-in fade-in slide-in-from-top-4">
                <h4 className="text-sm font-bold text-indigo-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> AI Generator
                </h4>
                <div className="flex gap-2">
                    <Input 
                        placeholder="e.g. 'Thermodynamics', 'French Revolution'" 
                        value={topic}
                        onChange={e => setTopic(e.target.value)}
                        className="bg-white"
                    />
                    <Button onClick={handleGenerateAI} variant="primary">Generate</Button>
                </div>
             </div>
        )}

        {/* Question List */}
        <div className="space-y-6">
            {questions.map((q, idx) => (
                <Card key={q.id} className="p-6 relative group border-l-4 border-l-transparent hover:border-l-indigo-500 transition-all">
                    <button 
                        onClick={() => setQuestions(questions.filter(item => item.id !== q.id))}
                        className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex gap-4">
                        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center">
                            {idx + 1}
                        </span>
                        
                        <div className="flex-grow space-y-4">
                            {/* Question Text */}
                            <Input 
                                value={q.text}
                                onChange={(e) => {
                                    const update = [...questions];
                                    update[idx].text = e.target.value;
                                    setQuestions(update);
                                }}
                                className="font-semibold text-lg border-transparent hover:border-slate-300 focus:border-indigo-500 px-0 -ml-2"
                            />

                            {/* Answer Section */}
                            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                                <div className="flex justify-between items-center mb-3">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                        {q.type === QuestionType.MULTIPLE_CHOICE ? 'Correct Answer & Options' : 'Grading Key / Answer'}
                                    </label>
                                    <Button 
                                        size="sm" 
                                        variant="ghost" 
                                        className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 h-7"
                                        onClick={() => handleGenerateAnswer(q.id)}
                                        isLoading={isAnswerLoading === q.id}
                                    >
                                        <Wand2 className="w-3 h-3 mr-1" /> Auto-Fill Answer
                                    </Button>
                                </div>

                                {q.type === QuestionType.MULTIPLE_CHOICE ? (
                                    <div className="space-y-2">
                                        {q.options?.map((opt, oIdx) => (
                                            <div key={oIdx} className="flex items-center gap-2">
                                                <div 
                                                    className={`w-4 h-4 rounded-full border-2 cursor-pointer flex-shrink-0 ${q.correctAnswer === opt ? 'border-green-500 bg-green-500' : 'border-slate-300'}`} 
                                                    onClick={() => {
                                                        const update = [...questions];
                                                        update[idx].correctAnswer = opt;
                                                        setQuestions(update);
                                                    }}
                                                />
                                                <input 
                                                    className={`flex-grow bg-transparent text-sm border-b border-transparent focus:border-slate-300 outline-none ${q.correctAnswer === opt ? 'font-medium text-green-700' : 'text-slate-600'}`}
                                                    value={opt}
                                                    onChange={(e) => {
                                                        const update = [...questions];
                                                        if (update[idx].options) {
                                                            update[idx].options![oIdx] = e.target.value;
                                                            // If this was the correct answer, update that too
                                                            if (q.correctAnswer === opt) update[idx].correctAnswer = e.target.value;
                                                        }
                                                        setQuestions(update);
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <TextArea 
                                        placeholder="Enter the correct answer or grading rubric..."
                                        className="bg-white border-slate-200"
                                        value={q.rubric || q.correctAnswer || ''}
                                        onChange={(e) => {
                                            const update = [...questions];
                                            update[idx].rubric = e.target.value;
                                            setQuestions(update);
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </Card>
            ))}
        </div>
      </div>
    </div>
  );
};

export default AssessmentEditor;