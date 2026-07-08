import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';

dotenv.config();

const hf = new HfInference(process.env.HF_TOKEN);

/**
 * Generates AI response using microsoft/DialoGPT-medium
 * Note: DialoGPT works best with English text
 */
export const generateChatResponse = async (message: string, personalityMode: string = 'Friendly Friend'): Promise<string> => {
  try {
    const promptPrefix = `Respond as a ${personalityMode}. `;
    const result = await hf.textGeneration({
      model: 'microsoft/DialoGPT-medium',
      inputs: promptPrefix + message
    });
    
    return result.generated_text || "I understand. Can you tell me a little more about that?";
  } catch (error) {
    console.error('Error generating chat response:', error);
    return "I'm experiencing a bit of trouble connecting to my thoughts right now, but I'm still here for you. How are you feeling?";
  }
};

/**
 * Detects crisis keywords (suicide, self harm, etc.)
 */
export const detectCrisis = (text: string): boolean => {
  const lowercaseText = text.toLowerCase();
  const crisisKeywords = [
    'suicide',
    'self harm',
    'kill myself',
    'i want to die',
    'nobody needs me',
    'life is meaningless'
  ];
  
  return crisisKeywords.some(keyword => lowercaseText.includes(keyword));
};
