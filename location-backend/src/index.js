import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import locationRouter from './routes/location.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4300;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'location-backend' });
});

app.use('/api/v1/locations', locationRouter);

const start = async () => {
  app.listen(PORT, () => {
    console.log(`Location backend listening on port ${PORT}`);
  });
};

start().catch((error) => {
  console.error('Location backend failed to start', error);
  process.exit(1);
});
