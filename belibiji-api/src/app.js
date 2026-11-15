import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRouter from './routes/auth.routes.js';
import supplyRoute from './routes/supply.routes.js';
import userRouter from './routes/user.routes.js';
import campaignRoute from './routes/campaign.routes.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';
import productRoute from './routes/product.routes.js';
import orderRoute from './routes/order.routes.js';
import midtransNotifRoute from './routes/midtrans.routes.js';
import recommendationRoute from './routes/recommendation.routes.js';
import educationRoute from './routes/education.routes.js';

const app = express();

const swaggerUiOptions = {
  explorer: true,
  swaggerOptions: {
    docExpansion: 'list',
    defaultModelsExpandDepth: 2,
    defaultModelExpandDepth: 3,
    persistAuthorization: true,
  },
};

// CORS: hanya izinkan origin frontend yang dikonfigurasi.
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'https://belibiji.vercel.app',
  'https://belibiji-git-deployment-bangalek29s-projects.vercel.app',
  'http://localhost:3000',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Izinkan request tanpa Origin (curl, webhook Midtrans, health-check)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  })
);
app.use(helmet());
app.use(express.json());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/supply', supplyRoute);
app.use('/api/v1/user', userRouter);
app.use('/api/v1/campaign', campaignRoute);
app.use('/api/v1/product', productRoute);
app.use('/api/v1/order', orderRoute);
app.use('/api/v1/midtrans', midtransNotifRoute);
app.use('/api/v1/recommendations', recommendationRoute);
app.use('/api/v1/education', educationRoute);

// ✅ Swagger UI (no manual redirect route)
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(swaggerSpec, swaggerUiOptions));
app.get('/api-docs/', swaggerUi.setup(swaggerSpec, swaggerUiOptions));

app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found',
  });
});

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  // Jangan bocorkan detail error internal ke client
  const message = statusCode >= 500 ? 'Internal Server Error' : err.message;

  if (statusCode >= 500) {
    console.error('Unhandled error:', err);
  }

  res.status(statusCode).json({
    message,
  });
});

export default app;
