import express, { Request, Response } from 'express';
import sql from 'mssql';
import getPool from '../config/database';
import { generateChatResponse, detectCrisis } from '../services/ai/chatService';
import { analyzeEmotion } from '../services/ai/emotionService';
import { detectLanguage } from '../services/ai/languageDetector';
import { translateToEnglish, translateFromEnglish } from '../services/ai/translationService';
import { analyzeIntent } from '../services/ai/intentService';
import { notifyEmergencyContacts } from './emergency';

const router = express.Router();

// Middleware to mock auth user
const authMiddleware = (req: any, res: Response, next: any) => {
  req.user = { userId: req.headers['user-id'] || 1 }; 
  next();
};

router.post('/message', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const { message, personalityMode } = req.body;
    const userId = (req as any).user.userId;
    const pool = await getPool();

    // Fetch user's personality mode if not provided in the request
    let activePersonality = personalityMode;
    if (!activePersonality) {
      try {
        const checkCol = await pool.request().query("SELECT COL_LENGTH('Users', 'AIPersonalityMode') AS ColExists");
        if (checkCol.recordset[0].ColExists) {
          const userRes = await pool.request().input('userId', sql.Int, userId).query('SELECT AIPersonalityMode FROM Users WHERE Id = @userId');
          if (userRes.recordset.length > 0 && userRes.recordset[0].AIPersonalityMode) {
            activePersonality = userRes.recordset[0].AIPersonalityMode;
          }
        }
      } catch (e) {
        console.error("Error fetching personality mode", e);
      }
    }
    if (!activePersonality) activePersonality = 'Friendly Friend';

    // 1. Detect Crisis on original message
    const isCrisis = detectCrisis(message);

    // 2. Detect Language automatically
    const language = await detectLanguage(message);

    // 3. Translate to English for AI processing
    let processingText = message;
    if (language !== 'en') {
      processingText = await translateToEnglish(message, language);
    }

    // 4. Emotion Detection & Intent Analysis (run in parallel)
    const [emotion, intent] = await Promise.all([
      analyzeEmotion(processingText),
      analyzeIntent(processingText)
    ]);

    // 5. Generate AI Response
    let aiResponseEn = await generateChatResponse(processingText, activePersonality);
    
    // Override if crisis
    if (isCrisis) {
      aiResponseEn = "I'm so sorry you're feeling this way. Please know that you are not alone and there is help available. I am opening emergency support resources for you right now. Please consider reaching out to a professional or someone you trust.";
      
      // Automatically attempt to notify emergency contacts
      try {
        await notifyEmergencyContacts(userId, "Automatic alert: User expressed severe crisis indicators in AI chat.", "Critical");
      } catch (err) {
        console.error("Automatic emergency notification failed or disabled:", err);
      }
    }

    // 6. Translate Back to User Language
    let finalAiResponse = aiResponseEn;
    if (language !== 'en') {
      finalAiResponse = await translateFromEnglish(aiResponseEn, language);
    }

    // 7. Save to DB
    
    // Save user message
    await pool.request()
      .input('userId', sql.Int, userId)
      .input('message', sql.NVarChar, message)
      .input('sender', sql.NVarChar, 'user')
      .input('lang', sql.NVarChar, language)
      .input('emotion', sql.NVarChar, emotion)
      .input('intent', sql.NVarChar, intent)
      .input('trans', sql.NVarChar, processingText)
      .input('personality', sql.NVarChar, activePersonality)
      .query(`
        INSERT INTO ChatHistory (UserId, Message, Sender, OriginalLanguage, DetectedEmotion, Intent, TranslatedMessage, PersonalityMode) 
        VALUES (@userId, @message, @sender, @lang, @emotion, @intent, @trans, @personality)
      `);

    // Save AI response
    await pool.request()
      .input('userId', sql.Int, userId)
      .input('message', sql.NVarChar, finalAiResponse)
      .input('sender', sql.NVarChar, 'ai')
      .input('lang', sql.NVarChar, language)
      .input('emotion', sql.NVarChar, 'neutral')
      .input('intent', sql.NVarChar, intent)
      .input('trans', sql.NVarChar, aiResponseEn)
      .input('personality', sql.NVarChar, activePersonality)
      .query(`
        INSERT INTO ChatHistory (UserId, Message, Sender, OriginalLanguage, DetectedEmotion, Intent, TranslatedMessage, PersonalityMode) 
        VALUES (@userId, @message, @sender, @lang, @emotion, @intent, @trans, @personality)
      `);

    res.json({
      reply: finalAiResponse,
      languageDetected: language,
      emotion: emotion,
      intent: intent,
      isCrisis: isCrisis
    });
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
      .query('SELECT * FROM ChatHistory WHERE UserId = @userId ORDER BY CreatedAt ASC');

    res.json(result.recordset);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
