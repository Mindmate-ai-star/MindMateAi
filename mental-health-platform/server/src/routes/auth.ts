import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sql from 'mssql';
import getPool from '../config/database';

const router = express.Router();

router.post('/register', async (req: Request, res: Response): Promise<any> => {
  try {
    const { email, password } = req.body;
    const name = req.body.username || req.body.name;
    const pool = await getPool();
    
    const existingUser = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT * FROM Users WHERE Email = @email');

    if (existingUser.recordset.length > 0) return res.status(400).json({ error: 'Email already exists' });
    
    const passwordHash = await bcrypt.hash(password, 10);
    
    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .input('password', sql.NVarChar, passwordHash)
      .input('name', sql.NVarChar, name)
      .query('INSERT INTO Users (Email, Password, Name) OUTPUT inserted.Id, inserted.Email, inserted.Name VALUES (@email, @password, @name)');
    
    const user = result.recordset[0];
    const token = jwt.sign({ userId: user.Id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    
    res.json({ token, user: { id: user.Id, name: user.Name, email: user.Email } });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.post('/login', async (req: Request, res: Response): Promise<any> => {
  try {
    const { email, password } = req.body;
    const pool = await getPool();

    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT * FROM Users WHERE Email = @email');

    if (result.recordset.length === 0) return res.status(400).json({ error: 'Invalid credentials' });
    
    const user = result.recordset[0];
    
    const isMatch = await bcrypt.compare(password, user.Password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign({ userId: user.Id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    res.json({ token, user: { id: user.Id, name: user.Name, email: user.Email } });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get('/me', async (req: Request, res: Response): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any;
    
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, decoded.userId)
      .query('SELECT Id, Name, Email FROM Users WHERE Id = @id');
      
    if (result.recordset.length === 0) return res.status(404).json({ error: 'User not found' });
    
    const user = result.recordset[0];
    res.json({ id: user.Id, name: user.Name, email: user.Email });
  } catch (error: any) {
    console.error(error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
