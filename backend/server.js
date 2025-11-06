import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import dotenv from 'dotenv';
import { createDb } from './db.js';
import buildApi from './routes/api.js';

dotenv.config();

const PORT = process.env.PORT || 4000;

const config = {
  useFakeStore: String(process.env.USE_FAKE_STORE || 'false').toLowerCase() === 'true',
  mockUserId: process.env.MOCK_USER_ID || 'demo-user'
};

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const db = await createDb();
app.use('/api', buildApi({ db, config }));

app.get('/', (_, res) => res.send('Vibe Commerce Mock Cart API running'));

app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
