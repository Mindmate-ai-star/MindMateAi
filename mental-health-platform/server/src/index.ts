import express from 'express';
import cors from 'express';
import dotenv from 'dotenv';
import getPool from './config/database';
import authRoutes from './routes/auth';
import chatRoutes from './routes/chat';
import journalRoutes from './routes/journal';
import moodRoutes from './routes/mood';
import emotionRoutes from './routes/emotion';
import translateRoutes from './routes/translate';
import emergencyRoutes from './routes/emergency';
import userRoutes from './routes/user';
import { runMigrations } from './database/migrations/init';

dotenv.config();

const app = express();
const corsMiddleware = require('cors');

app.use(corsMiddleware());
app.use(express.json());

// Run Migrations then start server
runMigrations().then(() => {
  console.log("Migrations complete, starting database connection...");
  getPool(); // Initialize pool
}).catch(err => {
  console.error("Failed to run migrations:", err);
});

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/emotion', emotionRoutes);
app.use('/api/translate', translateRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/user', userRoutes);

// Mock recommendations endpoint
app.post('/api/recommendations', (req, res) => {
  res.json({ recommendations: ["Stay positive", "Try to meditate"] });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
