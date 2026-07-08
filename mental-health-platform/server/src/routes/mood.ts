import express, { Request, Response } from 'express';
import sql from 'mssql';
import getPool from '../config/database';

const router = express.Router();

const authMiddleware = (req: any, res: Response, next: any) => {
  req.user = { userId: req.headers['user-id'] || 1 };
  next();
};

router.post('/entry', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const { moodScore, stressLevel, anxietyLevel, notes } = req.body;
    const userId = (req as any).user.userId;
    const pool = await getPool();

    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('moodScore', sql.Int, moodScore)
      .input('stressLevel', sql.Int, stressLevel)
      .input('anxietyLevel', sql.Int, anxietyLevel)
      .input('notes', sql.NVarChar, notes || '')
      .query(`
        INSERT INTO MoodEntries (UserId, MoodScore, StressLevel, AnxietyLevel, Notes)
        OUTPUT inserted.*
        VALUES (@userId, @moodScore, @stressLevel, @anxietyLevel, @notes)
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
      .query('SELECT * FROM MoodEntries WHERE UserId = @userId ORDER BY CreatedAt DESC');

    res.json(result.recordset);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
