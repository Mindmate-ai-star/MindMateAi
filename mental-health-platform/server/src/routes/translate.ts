import express, { Request, Response } from 'express';
import { translateText } from '../services/ai/translationService';

const router = express.Router();

router.post('/', async (req: Request, res: Response): Promise<any> => {
  try {
    const { text, sourceLang, targetLang } = req.body;
    if (!text || !sourceLang || !targetLang) {
      return res.status(400).json({ error: 'text, sourceLang, and targetLang are required' });
    }
    const translatedText = await translateText(text, sourceLang, targetLang);
    res.json({ translatedText });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
