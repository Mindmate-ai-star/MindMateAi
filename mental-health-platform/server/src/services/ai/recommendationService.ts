import { analyzeEmotion } from './emotionService';

interface JournalAnalysisResult {
  moodScore: number;
  stressLevel: number;
  anxietyLevel: number;
  wellnessScore: number;
  recommendations: string;
}

export const analyzeJournalEntry = async (content: string): Promise<JournalAnalysisResult> => {
  // Use the emotion detection to gauge the tone
  const primaryEmotion = await analyzeEmotion(content);
  
  let moodScore = 5;
  let stressLevel = 5;
  let anxietyLevel = 5;
  let wellnessScore = 50;

  // Simple heuristic mapping based on detected emotion for the numerical scores
  switch (primaryEmotion.toLowerCase()) {
    case 'joy':
    case 'admiration':
    case 'optimism':
    case 'love':
    case 'amusement':
      moodScore = 8;
      stressLevel = 2;
      anxietyLevel = 2;
      wellnessScore = 85;
      break;
    case 'sadness':
    case 'disappointment':
    case 'grief':
      moodScore = 3;
      stressLevel = 6;
      anxietyLevel = 5;
      wellnessScore = 40;
      break;
    case 'anxiety':
    case 'fear':
    case 'nervousness':
      moodScore = 4;
      stressLevel = 8;
      anxietyLevel = 9;
      wellnessScore = 35;
      break;
    case 'anger':
    case 'annoyance':
    case 'disapproval':
      moodScore = 3;
      stressLevel = 7;
      anxietyLevel = 4;
      wellnessScore = 45;
      break;
    default:
      moodScore = 5;
      stressLevel = 5;
      anxietyLevel = 5;
      wellnessScore = 60;
      break;
  }

  // Adjust for length (longer journaling often implies processing)
  if (content.length > 200 && wellnessScore < 80) {
    wellnessScore += 5; 
  }

  // Use Hugging Face DialoGPT for dynamic recommendation generation
  let recommendations = "Consider reflecting more on these feelings. Mindfulness meditation might help center your thoughts.";
  try {
    const { HfInference } = require('@huggingface/inference');
    const hf = new HfInference(process.env.HF_TOKEN);
    const result = await hf.conversational({
      model: 'microsoft/DialoGPT-medium',
      inputs: {
        text: `I just wrote this journal entry: "${content}". Can you give me one short, empathetic piece of advice or recommendation?`
      }
    });
    if (result.generated_text) {
      recommendations = result.generated_text;
    }
  } catch (error) {
    console.error('Error generating recommendation:', error);
  }

  return {
    moodScore,
    stressLevel,
    anxietyLevel,
    wellnessScore,
    recommendations
  };
};
