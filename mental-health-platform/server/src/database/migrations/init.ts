import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

const adminConfig: sql.config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER || 'localhost',
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

const dbName = process.env.DB_DATABASE || 'MindMate';

export const runMigrations = async () => {
  try {
    console.log('Connecting to SQL Server for migrations...');
    const pool = await sql.connect(adminConfig);
    
    // Create database if not exists
    const dbCheck = await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${dbName}')
      BEGIN
        CREATE DATABASE ${dbName};
      END
    `);
    
    console.log(`Database ${dbName} checked/created.`);
    
    // Connect to the specific database
    const dbConfig = { ...adminConfig, database: dbName };
    const dbPool = await sql.connect(dbConfig);
    
    // Create Users table
    await dbPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' and xtype='U')
      CREATE TABLE Users (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Email NVARCHAR(255) UNIQUE NOT NULL,
        Password NVARCHAR(255) NOT NULL,
        Name NVARCHAR(255) NOT NULL,
        CreatedAt DATETIME DEFAULT GETDATE(),
        UpdatedAt DATETIME DEFAULT GETDATE()
      )
    `);

    // Create ChatHistory table
    await dbPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ChatHistory' and xtype='U')
      CREATE TABLE ChatHistory (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT FOREIGN KEY REFERENCES Users(Id),
        Message NVARCHAR(MAX) NOT NULL,
        Sender NVARCHAR(50) NOT NULL, -- 'user' or 'ai'
        OriginalLanguage NVARCHAR(50),
        DetectedEmotion NVARCHAR(50),
        Intent NVARCHAR(100),
        TranslatedMessage NVARCHAR(MAX),
        CreatedAt DATETIME DEFAULT GETDATE()
      )
    `);

    // Add Intent column if it doesn't exist (for existing tables)
    await dbPool.request().query(`
      IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Intent' AND Object_ID = Object_ID(N'ChatHistory'))
      BEGIN
          ALTER TABLE ChatHistory ADD Intent NVARCHAR(100)
      END
    `);

    // Add PersonalityMode to ChatHistory
    await dbPool.request().query(`
      IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'PersonalityMode' AND Object_ID = Object_ID(N'ChatHistory'))
      BEGIN
          ALTER TABLE ChatHistory ADD PersonalityMode NVARCHAR(50)
      END
    `);

    // Add AIPersonalityMode to Users
    await dbPool.request().query(`
      IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'AIPersonalityMode' AND Object_ID = Object_ID(N'Users'))
      BEGIN
          ALTER TABLE Users ADD AIPersonalityMode NVARCHAR(50) DEFAULT 'Friendly Friend'
      END
    `);

    // Create MoodEntries table
    await dbPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='MoodEntries' and xtype='U')
      CREATE TABLE MoodEntries (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT FOREIGN KEY REFERENCES Users(Id),
        MoodScore INT NOT NULL, -- e.g., 1-10
        StressLevel INT NOT NULL,
        AnxietyLevel INT NOT NULL,
        Notes NVARCHAR(MAX),
        CreatedAt DATETIME DEFAULT GETDATE()
      )
    `);

    // Create JournalEntries table
    await dbPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='JournalEntries' and xtype='U')
      CREATE TABLE JournalEntries (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT FOREIGN KEY REFERENCES Users(Id),
        Content NVARCHAR(MAX) NOT NULL,
        EmotionScore DECIMAL(5,2),
        StressScore DECIMAL(5,2),
        MentalWellnessScore DECIMAL(5,2),
        AIRecommendations NVARCHAR(MAX),
        CreatedAt DATETIME DEFAULT GETDATE()
      )
    `);

    // Create Appointments table
    await dbPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Appointments' and xtype='U')
      CREATE TABLE Appointments (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT FOREIGN KEY REFERENCES Users(Id),
        CounselorName NVARCHAR(255) NOT NULL,
        AppointmentDate DATETIME NOT NULL,
        Status NVARCHAR(50) DEFAULT 'Scheduled',
        CreatedAt DATETIME DEFAULT GETDATE()
      )
    `);

    // Create EmergencyContacts table
    await dbPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='EmergencyContacts' and xtype='U')
      CREATE TABLE EmergencyContacts (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT FOREIGN KEY REFERENCES Users(Id),
        Name NVARCHAR(255) NOT NULL,
        Relationship NVARCHAR(100),
        PhoneNumber NVARCHAR(50) NOT NULL,
        Email NVARCHAR(255),
        CreatedAt DATETIME DEFAULT GETDATE()
      )
    `);

    // Add Email column to EmergencyContacts if it doesn't exist
    await dbPool.request().query(`
      IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Email' AND Object_ID = Object_ID(N'EmergencyContacts'))
      BEGIN
          ALTER TABLE EmergencyContacts ADD Email NVARCHAR(255)
      END
    `);

    // Add EmergencyMonitoringEnabled to Users
    await dbPool.request().query(`
      IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'EmergencyMonitoringEnabled' AND Object_ID = Object_ID(N'Users'))
      BEGIN
          ALTER TABLE Users ADD EmergencyMonitoringEnabled BIT DEFAULT 0
      END
    `);

    // Create EmergencyAlertLogs table
    await dbPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='EmergencyAlertLogs' and xtype='U')
      CREATE TABLE EmergencyAlertLogs (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT FOREIGN KEY REFERENCES Users(Id),
        RiskLevel NVARCHAR(50) NOT NULL,
        ConsentStatus NVARCHAR(50) NOT NULL,
        SentAt DATETIME DEFAULT GETDATE()
      )
    `);

    // Create AIRecommendations table
    await dbPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='AIRecommendations' and xtype='U')
      CREATE TABLE AIRecommendations (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT FOREIGN KEY REFERENCES Users(Id),
        RecommendationText NVARCHAR(MAX) NOT NULL,
        Type NVARCHAR(100), -- e.g., 'Article', 'Activity'
        CreatedAt DATETIME DEFAULT GETDATE()
      )
    `);

    console.log('All migrations completed successfully.');
    
    // Close connections
    await dbPool.close();
    await pool.close();
    
  } catch (err) {
    console.error('Migration failed:', err);
    throw err;
  }
};

if (require.main === module) {
  runMigrations();
}
