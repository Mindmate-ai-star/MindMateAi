import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';

dotenv.config();

const hf = new HfInference(process.env.HF_TOKEN);

/**
 * Detects the language of the provided text.
 * Falls back to 'en' (English) if detection fails.
 * 
 * Target Supported Languages & BCP-47 codes approximation:
 * English (en), Hindi (hi), Punjabi (pa), Urdu (ur), 
 * French (fr), German (de), Spanish (es), Arabic (ar), 
 * Chinese (zh), Japanese (ja)
 */
export const detectLanguage = async (text: string): Promise<string> => {
  try {
    const result = await hf.textClassification({
      model: 'papluca/xlm-roberta-base-language-detection',
      inputs: text,
    });
    
    if (result && result.length > 0) {
      const bestMatch = result[0].label;
      // The model returns ISO 639-1 language codes like 'en', 'fr', 'zh', etc.
      return bestMatch;
    }
    return 'en';
  } catch (error) {
    console.error('Error detecting language:', error);
    return 'en';
  }
};
