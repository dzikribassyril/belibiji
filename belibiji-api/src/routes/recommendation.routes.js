import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { getAgronomicRecommendations, getMyRecommendations, getSimilarProducts } from '../controllers/recommendation.controller.js';

const recommendationRoute = Router();

recommendationRoute.get('/me', authenticate, getMyRecommendations);
recommendationRoute.post('/agronomic', getAgronomicRecommendations);
recommendationRoute.get('/', getSimilarProducts);

export default recommendationRoute;
