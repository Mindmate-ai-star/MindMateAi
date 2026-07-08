import express, { Request, Response } from 'express';
import sql from 'mssql';
import getPool from '../config/database';

const router = express.Router();

// Middleware to mock auth user
const authMiddleware = (req: any, res: Response, next: any) => {
  req.user = { userId: req.headers['user-id'] || 1 }; 
  next();
};

router.get('/personality', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user.userId;
    const pool = await getPool();

    // Check if AIPersonalityMode column exists
    const checkCol = await pool.request().query(`
      SELECT COL_LENGTH('Users', 'AIPersonalityMode') AS ColExists
    `);
    
    if (!checkCol.recordset[0].ColExists) {
      return res.json({ personalityMode: 'Friendly Friend' }); // default if not migrated
    }

    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT AIPersonalityMode FROM Users WHERE Id = @userId');

    if (result.recordset.length > 0 && result.recordset[0].AIPersonalityMode) {
      return res.json({ personalityMode: result.recordset[0].AIPersonalityMode });
    } else {
      return res.json({ personalityMode: 'Friendly Friend' });
    }
  } catch (error: any) {
    console.error('Error fetching personality mode:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.put('/personality', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user.userId;
    const { personalityMode } = req.body;
    
    if (!personalityMode) {
      return res.status(400).json({ error: 'personalityMode is required' });
    }

    const pool = await getPool();

    // Ensure the column exists
    const checkCol = await pool.request().query(`
      SELECT COL_LENGTH('Users', 'AIPersonalityMode') AS ColExists
    `);
    
    if (checkCol.recordset[0].ColExists) {
      await pool.request()
        .input('userId', sql.Int, userId)
        .input('mode', sql.NVarChar, personalityMode)
        .query('UPDATE Users SET AIPersonalityMode = @mode WHERE Id = @userId');
    }

    res.json({ success: true, personalityMode });
  } catch (error: any) {
    console.error('Error updating personality mode:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
