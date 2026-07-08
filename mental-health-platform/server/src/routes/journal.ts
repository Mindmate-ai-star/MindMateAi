import express, { Request, Response } from 'express';
import sql from 'mssql';
import getPool from '../config/database';
import { analyzeJournalEntry } from '../services/ai/recommendationService';

const router = express.Router();

const authMiddleware = (req: any, res: Response, next: any) => {
  req.user = { userId: req.headers['user-id'] || 1 };
  next();
};

router.post('/analyze', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const { content } = req.body;
    const userId = (req as any).user.userId;
    const pool = await getPool();

    // AI Analysis (Emotion, Stress, Anxiety, Wellness, Recommendations)
    const analysis = await analyzeJournalEntry(content);

    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('content', sql.NVarChar, content)
      .input('emotionScore', sql.Decimal(5, 2), analysis.moodScore)
      .input('stressScore', sql.Decimal(5, 2), analysis.stressLevel)
      .input('mentalWellnessScore', sql.Decimal(5, 2), analysis.wellnessScore)
      .input('recommendations', sql.NVarChar, analysis.recommendations)
      .query(`
        INSERT INTO JournalEntries (UserId, Content, EmotionScore, StressScore, MentalWellnessScore, AIRecommendations)
        OUTPUT inserted.*
        VALUES (@userId, @content, @emotionScore, @stressScore, @mentalWellnessScore, @recommendations)
      `);

    res.json(result.recordset[0]);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Keep original alias for compatibility with the frontend UI I built
router.post('/entry', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const { content } = req.body;
    const userId = (req as any).user.userId;
    const pool = await getPool();

    // AI Analysis
    const analysis = await analyzeJournalEntry(content);

    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('content', sql.NVarChar, content)
      .input('emotionScore', sql.Decimal(5, 2), analysis.moodScore)
      .input('stressScore', sql.Decimal(5, 2), analysis.stressLevel)
      .input('mentalWellnessScore', sql.Decimal(5, 2), analysis.wellnessScore)
      .input('recommendations', sql.NVarChar, analysis.recommendations)
      .query(`
        INSERT INTO JournalEntries (UserId, Content, EmotionScore, StressScore, MentalWellnessScore, AIRecommendations)
        OUTPUT inserted.*
        VALUES (@userId, @content, @emotionScore, @stressScore, @mentalWellnessScore, @recommendations)
      `);

    res.json(result.recordset[0]);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get('/history', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user.userId;
    const pool = await getPool();

    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT * FROM JournalEntries WHERE UserId = @userId ORDER BY CreatedAt DESC');

    res.json(result.recordset);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
