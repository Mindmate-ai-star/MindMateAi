import express, { Request, Response } from 'express';
import sql from 'mssql';
import getPool from '../config/database';
import twilio from 'twilio';

const router = express.Router();

// Mock auth middleware for demonstration
const authMiddleware = (req: any, res: Response, next: any) => {
  req.user = { userId: req.headers['user-id'] || 1 }; 
  next();
};

// Toggle Emergency Monitoring
router.post('/toggle-monitoring', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user.userId;
    const { enabled } = req.body;
    const pool = await getPool();

    await pool.request()
      .input('userId', sql.Int, userId)
      .input('enabled', sql.Bit, enabled ? 1 : 0)
      .query('UPDATE Users SET EmergencyMonitoringEnabled = @enabled WHERE Id = @userId');

    res.json({ success: true, enabled });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Get User Settings & Contacts
router.get('/settings', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user.userId;
    const pool = await getPool();

    const userResult = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT EmergencyMonitoringEnabled FROM Users WHERE Id = @userId');

    const contactsResult = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT * FROM EmergencyContacts WHERE UserId = @userId');

    res.json({
      monitoringEnabled: userResult.recordset[0]?.EmergencyMonitoringEnabled || false,
      contacts: contactsResult.recordset
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Add Emergency Contact
router.post('/contacts', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user.userId;
    const { name, relationship, phoneNumber, email } = req.body;
    const pool = await getPool();

    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('name', sql.NVarChar, name)
      .input('relationship', sql.NVarChar, relationship)
      .input('phone', sql.NVarChar, phoneNumber)
      .input('email', sql.NVarChar, email || null)
      .query(`
        INSERT INTO EmergencyContacts (UserId, Name, Relationship, PhoneNumber, Email) 
        OUTPUT INSERTED.*
        VALUES (@userId, @name, @relationship, @phone, @email)
      `);

    res.json(result.recordset[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Delete Emergency Contact
router.delete('/contacts/:id', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user.userId;
    const contactId = req.params.id;
    const pool = await getPool();

    await pool.request()
      .input('userId', sql.Int, userId)
      .input('id', sql.Int, contactId)
      .query('DELETE FROM EmergencyContacts WHERE Id = @id AND UserId = @userId');

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export const notifyEmergencyContacts = async (userId: number, message: string, riskLevel: string) => {
  const pool = await getPool();

  // 1. Check if monitoring is enabled
  const userResult = await pool.request()
    .input('userId', sql.Int, userId)
    .query('SELECT Name, EmergencyMonitoringEnabled FROM Users WHERE Id = @userId');
  
  if (userResult.recordset.length === 0) {
    throw new Error('User not found');
  }

  const user = userResult.recordset[0];
  if (!user.EmergencyMonitoringEnabled) {
    throw new Error('Emergency monitoring is not enabled by user');
  }

  // 2. Fetch contacts
  const contactsResult = await pool.request()
    .input('userId', sql.Int, userId)
    .query('SELECT * FROM EmergencyContacts WHERE UserId = @userId');

  const contacts = contactsResult.recordset;
  if (contacts.length === 0) {
    throw new Error('No emergency contacts found');
  }

  // 3. Send Notifications
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

  let notificationStatus = 'Mocked (No Keys)';

  if (twilioSid && twilioToken && twilioPhone) {
    const client = twilio(twilioSid, twilioToken);
    
    const sendPromises = contacts.map((contact: any) => {
      const body = `MindMate Alert: ${user.Name} (${contact.Relationship}) may be experiencing a mental health crisis. Risk Level: ${riskLevel}. ${message ? 'Context: ' + message : ''}`;
      
      const promises = [];
      // Send SMS
      promises.push(
        client.messages.create({
          body,
          from: twilioPhone,
          to: contact.PhoneNumber
        }).catch(err => console.error(`Failed to send SMS to ${contact.PhoneNumber}: `, err))
      );
      
      // Send WhatsApp
      promises.push(
        client.messages.create({
          body,
          from: `whatsapp:${twilioPhone}`,
          to: `whatsapp:${contact.PhoneNumber}`
        }).catch(err => console.error(`Failed to send WhatsApp to ${contact.PhoneNumber}: `, err))
      );

      return Promise.all(promises);
    });

    await Promise.all(sendPromises);
    notificationStatus = 'Sent via Twilio (SMS & WhatsApp)';
  } else {
    console.warn('Twilio credentials not found. Mocking emergency notifications:');
    contacts.forEach((contact: any) => {
      console.log(`[MOCK WHATSAPP/SMS] To ${contact.PhoneNumber}: MindMate Alert - ${user.Name} is at ${riskLevel} risk.`);
    });
  }

  // 4. Log the alert
  await pool.request()
    .input('userId', sql.Int, userId)
    .input('riskLevel', sql.NVarChar, riskLevel)
    .input('consentStatus', sql.NVarChar, 'Consented')
    .query(`
      INSERT INTO EmergencyAlertLogs (UserId, RiskLevel, ConsentStatus)
      VALUES (@userId, @riskLevel, @consentStatus)
    `);

  return { notifiedCount: contacts.length, status: notificationStatus };
};

// Notify Emergency Contacts
router.post('/notify', authMiddleware, async (req: Request, res: Response): Promise<any> => {
  try {
    const userId = (req as any).user.userId;
    const { message, riskLevel } = req.body;
    const result = await notifyEmergencyContacts(userId, message, riskLevel);
    res.json({ success: true, ...result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
