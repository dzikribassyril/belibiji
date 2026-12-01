import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';

export const authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if(!token){
            const error = new Error("Unathorized");
            error.statusCode = 401;
            throw error;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const user = await prisma.user.findUnique({
            where: { userId: decoded.userId }
        });
        
        if (!user) {
            const error = new Error("User not found");
            error.statusCode = 404;
            throw error;
        }
        
        req.user = user; // Attach user to request
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            const unauthorized = new Error('Invalid or expired token');
            unauthorized.statusCode = 401;
            return next(unauthorized);
        }
        next(error);
    }
}

export const authorizeAdmin = async (req, res, next)=>{
    try {
        if(req.user.role !=='ADMIN'){
            const error = new Error("Only admins can access this route");
            error.statusCode = 403;
            throw error;
        }
        next();
    } catch (error) {
        next(error)
    }
}
