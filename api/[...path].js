// Vercel serverless entry: catch-all, so every /api/* request lands here with its original URL
import { createApp } from '../server/app.js';

export default createApp();
