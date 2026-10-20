import express from 'express';
import cors from 'cors';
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

// Log environment variables for debugging
console.log('⚙️  Environment Configuration:');
console.log('  BASE_URL:', process.env.BASE_URL || 'NOT SET');
console.log('  BASE_URL_NGROK:', process.env.BASE_URL_NGROK || 'NOT SET');
console.log('  FRONTEND_URL:', process.env.FRONTEND_URL || 'NOT SET');
console.log('  MIDTRANS_IS_PRODUCTION:', process.env.MIDTRANS_IS_PRODUCTION || 'NOT SET');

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

app.use(cors());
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

  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
  });
});

export default app;
