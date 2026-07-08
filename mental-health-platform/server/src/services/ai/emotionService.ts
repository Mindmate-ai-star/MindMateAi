import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';

dotenv.config();

const hf = new HfInference(process.env.HF_TOKEN);

/**
 * Detects multiple detailed emotions using roberta-base-go_emotions
 */
export const detectDetailedEmotion = async (text: string) => {
  try {
    const result = await hf.textClassification({
      model: 'SamLowe/roberta-base-go_emotions',
      inputs: text,
    });
    return result; // Array of { label, score }
  } catch (error) {
    console.error('Error detecting detailed emotion:', error);
    return [{ label: 'neutral', score: 1.0 }];
  }
};

/**
 * Validates/Classifies basic emotions using distilbert-base-uncased-emotion
 */
export const classifyBasicEmotion = async (text: string) => {
  try {
    const result = await hf.textClassification({
      model: 'bhadresh-savani/distilbert-base-uncased-emotion',
      inputs: text,
    });
    return result;
  } catch (error) {
    console.error('Error classifying basic emotion:', error);
    return [{ label: 'neutral', score: 1.0 }];
  }
};

/**
 * Combined emotion analysis extracting the primary emotion
 */
export const analyzeEmotion = async (text: string): Promise<string> => {
  const [detailed, basic] = await Promise.all([
    detectDetailedEmotion(text),
    classifyBasicEmotion(text)
  ]);
  
  // Try to use the highest scored basic emotion, or fall back to detailed
  const primaryBasic = basic && basic.length > 0 ? basic[0].label : 'neutral';
  const primaryDetailed = detailed && detailed.length > 0 ? detailed[0].label : 'neutral';
  
  // You can combine logic here, for now return basic as primary fallback
  return primaryBasic !== 'neutral' ? primaryBasic : primaryDetailed;
};
