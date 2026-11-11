import dotenv from 'dotenv';
import app from './app.js';

import connectDB from './config/db.js';
dotenv.config();

const PORT = process.env.PORT || 5000;
//MongoDB connect
await connectDB();

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/api/health`);
});