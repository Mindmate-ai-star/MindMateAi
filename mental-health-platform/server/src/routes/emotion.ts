import express, { Request, Response } from 'express';
import { analyzeEmotion } from '../services/ai/emotionService';

const router = express.Router();

router.post('/', async (req: Request, res: Response): Promise<any> => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }
    const emotion = await analyzeEmotion(text);
    res.json({ emotion });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
