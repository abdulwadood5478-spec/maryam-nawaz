import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// In-memory / env fallback config
let notifyConfig = {
  whatsappNumber: process.env.WHATSAPP_NUMBER || '923098252089',
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID || '8902462017',
};

// Notification endpoints
app.get('/api/notify/config', (_req, res) => {
  res.json({
    whatsappNumber: notifyConfig.whatsappNumber,
    hasTelegramToken: Boolean(notifyConfig.telegramBotToken),
    telegramChatId: notifyConfig.telegramChatId,
  });
});

app.post('/api/notify/config', (req, res) => {
  const { whatsappNumber, telegramBotToken, telegramChatId } = req.body;
  if (whatsappNumber) notifyConfig.whatsappNumber = whatsappNumber;
  if (typeof telegramBotToken === 'string' && telegramBotToken.trim()) {
    notifyConfig.telegramBotToken = telegramBotToken.trim();
  }
  if (typeof telegramChatId === 'string' && telegramChatId.trim()) {
    notifyConfig.telegramChatId = telegramChatId.trim();
  }
  res.json({ success: true, message: 'Notification settings updated.' });
});

app.post('/api/notify/telegram', async (req, res) => {
  const { botToken, chatId, text } = req.body;
  const token = botToken || notifyConfig.telegramBotToken;
  const targetChatId = chatId || notifyConfig.telegramChatId;

  if (!token || !targetChatId) {
    return res.status(400).json({
      success: false,
      message: 'Telegram Bot Token or Chat ID not specified.',
    });
  }

  try {
    const telegramRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: targetChatId,
        text: text,
        parse_mode: 'HTML',
      }),
    });
    const data = await telegramRes.json();
    if (data.ok) {
      return res.json({ success: true, message: 'Message sent to Telegram successfully.' });
    } else {
      return res.status(400).json({ success: false, message: data.description || 'Telegram API error' });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// In-memory applications storage for real-time synchronization
let serverApplications: any[] = [];

app.get('/api/applications', (_req, res) => {
  res.json({ applications: serverApplications });
});

app.post('/api/applications', (req, res) => {
  const appData = req.body;
  if (!appData || !appData.id) {
    return res.status(400).json({ error: 'Invalid application data' });
  }
  const idx = serverApplications.findIndex((a) => a.id === appData.id || a.referenceNo === appData.referenceNo);
  if (idx >= 0) {
    serverApplications[idx] = { ...serverApplications[idx], ...appData, updatedAt: new Date().toISOString() };
  } else {
    serverApplications.unshift({ ...appData, updatedAt: new Date().toISOString() });
  }
  res.json({ success: true, application: idx >= 0 ? serverApplications[idx] : serverApplications[0] });
});

app.patch('/api/applications/:id/otp', (req, res) => {
  const { id } = req.params;
  const { otpCode } = req.body;
  const target = serverApplications.find((a) => a.id === id || a.referenceNo === id);
  if (!target) {
    return res.status(404).json({ error: 'Application not found' });
  }
  target.otpInfo = {
    otpCode,
    isVerified: true,
    verifiedAt: new Date().toISOString(),
  };
  target.stage = 'otp_submitted';
  target.status = 'approved';
  target.updatedAt = new Date().toISOString();
  res.json({ success: true, application: target });
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, () => {
    console.log(`ASAAN KAROBAR server listening on port ${port}`);
  });
}

startServer();
