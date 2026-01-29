import { GoogleGenAI, Type } from "@google/genai";
import { Assessment, Question, QuestionType } from "../types";

// Helper to get safe API key
const getAiClient = () => {
  // Use process.env.API_KEY directly as required by guidelines
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const MODEL_FLASH = 'gemini-3-flash-preview';

export const generateQuestionsAI = async (
  topic: string,
  count: number,
  level: string,
  type: QuestionType
): Promise<Partial<Question>[]> => {
  const ai = getAiClient();
  
  const prompt = `Generate ${count} ${type} questions about "${topic}" for ${level} level students.
  For MULTIPLE_CHOICE, include 4 options and the correct answer.
  For SHORT_ANSWER or LONG_ANSWER, include a grading rubric/key points.
  Output JSON only.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              type: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              rubric: { type: Type.STRING },
            },
            required: ["text", "type"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    // Safety check for empty JSON
    const parsed = JSON.parse(text);
    return parsed.map((q: any) => ({
      ...q,
      points: 10, // Default points
      id: crypto.randomUUID(),
      type: type // Ensure type matches requested
    }));

  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};

export interface GradingResult {
  score: number;
  feedback: string;
}

export const gradeAnswerAI = async (
  question: Question,
  studentAnswer: string
): Promise<GradingResult> => {
  const ai = getAiClient();

  const prompt = `You are a teacher grading an exam.
  Question: "${question.text}"
  Question Type: ${question.type}
  Max Points: ${question.points}
  ${question.correctAnswer ? `Correct Answer: ${question.correctAnswer}` : ''}
  ${question.rubric ? `Rubric/Key Points: ${question.rubric}` : ''}
  
  Student Answer: "${studentAnswer}"
  
  Task:
  1. Determine the score (0 to ${question.points}).
  2. Provide helpful, constructive feedback explaining the score and how to improve.
  3. Be fair but strict based on the rubric.
  
  Return JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
          },
          required: ["score", "feedback"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);

  } catch (error) {
    console.error("AI Grading Error:", error);
    return { score: 0, feedback: "AI Grading Failed. Please mark manually." };
  }
};

export const getTutorHelp = async (
  questionText: string,
  history: string[]
): Promise<string> => {
  const ai = getAiClient();
  
  try {
    const chat = ai.chats.create({
      model: MODEL_FLASH,
      config: {
        systemInstruction: "You are a helpful tutor assistant for a student. Your goal is to help them understand the question WITHOUT giving the direct answer. Provide hints, conceptual explanations, or similar examples. Keep responses concise and encouraging."
      }
    });
    
    const result = await chat.sendMessage({
      message: `The student is stuck on this question: "${questionText}". 
      Recent interaction context: ${history.join('; ')}.
      Give a hint.`
    });

    return result.text || "I'm having trouble helping right now.";
  } catch (error) {
    console.error("Tutor Error:", error);
    return "The AI tutor is currently offline.";
  }
};

// New Function: Generate Answer for a manually typed question
export const generateAnswerAI = async (
  questionText: string,
  type: QuestionType
): Promise<{ correctAnswer: string, options?: string[], rubric?: string }> => {
  const ai = getAiClient();
  
  const prompt = `I have a question: "${questionText}". 
  The type is ${type}.
  Provide the correct answer. 
  If it is MULTIPLE_CHOICE, provide 3 wrong options and 1 correct option.
  If it is SHORT/LONG ANSWER, provide a grading rubric.
  Return JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            correctAnswer: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            rubric: { type: Type.STRING }
          },
          required: ["correctAnswer"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    return JSON.parse(text);
  } catch (e) {
    console.error("AI Answer Gen Error", e);
    return { correctAnswer: "Error generating answer." };
  }
};