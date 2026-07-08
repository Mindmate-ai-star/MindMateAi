import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';

dotenv.config();

const hf = new HfInference(process.env.HF_TOKEN);

// Mapping from common ISO codes to NLLB FLORES-200 codes
const nllbLangMap: Record<string, string> = {
  en: 'eng_Latn',
  hi: 'hin_Deva',
  pa: 'pan_Guru',
  ur: 'urd_Arab',
  es: 'spa_Latn',
  fr: 'fra_Latn',
  de: 'deu_Latn',
  ar: 'arb_Arab',
  zh: 'zho_Hans',
  ja: 'jpn_Jpan'
};

const getFloresCode = (lang: string): string => {
  return nllbLangMap[lang.toLowerCase()] || 'eng_Latn';
};

/**
 * Translates text between specified languages using facebook/nllb-200-distilled-600M
 */
export const translateText = async (text: string, srcLang: string, tgtLang: string): Promise<string> => {
  if (srcLang === tgtLang || (!nllbLangMap[srcLang] && !nllbLangMap[tgtLang])) {
    return text;
  }

  const srcFlores = getFloresCode(srcLang);
  const tgtFlores = getFloresCode(tgtLang);

  if (srcFlores === tgtFlores) {
    return text;
  }

  try {
    const result = await hf.translation({
      model: 'facebook/nllb-200-distilled-600M',
      inputs: text,
      // @ts-ignore: Custom params required for NLLB translation not fully typed in SDK
      parameters: {
        src_lang: srcFlores,
        tgt_lang: tgtFlores
      }
    });

    return result.translation_text || text;
  } catch (error) {
    console.error(`Error translating from ${srcLang} to ${tgtLang}:`, error);
    return text; // Return original on failure
  }
};

export const translateToEnglish = async (text: string, srcLang: string): Promise<string> => {
  return translateText(text, srcLang, 'en');
};

export const translateFromEnglish = async (text: string, tgtLang: string): Promise<string> => {
  return translateText(text, 'en', tgtLang);
};
