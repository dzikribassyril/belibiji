import express from 'express';
import authRouter from './routes/auth.routes.js';
import supplyRoute from './routes/supply.routes.js';

const app = express();

app.use(express.json());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/supply', supplyRoute);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

export default app;