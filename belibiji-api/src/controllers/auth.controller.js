import bcrypt from 'bcryptjs'; 
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import crypto from 'crypto';
import { sendVerificationEmail, sendPasswordResetEmail } from '../services/emailService.js';

const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

const buildVerifyRedirectUrl = (status, message, detail) => {
    const redirectUrl = new URL('/auth/verify', frontendBaseUrl);
    redirectUrl.searchParams.set('status', status);
    if (message) redirectUrl.searchParams.set('message', message);
    if (detail) redirectUrl.searchParams.set('detail', detail);
    return redirectUrl.toString();
};
export const signUp = async(req,res,next)=>{
    try {
        const { name,email,password,phone,address,city,province } = req.body;

        // Validasi input
        if (!name || !email || !password || !phone || !address || !city || !province) {
            return res.status(400).json({ message: 'name, email, password, phone, address, city, and province are required' });
        }

        if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ message: 'name, email, and password must be strings' });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const existingUser = await prisma.user.findUnique({
            where:{email}
        })
        if(existingUser){
            return res.status(400).json({ message:'user already exist!' })
        }
        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password,salt);

        // Generate token verifikasi
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 jam

        const user = await prisma.user.create({
            data:{
                name,
                email,
                password:hashedPassword,
                phone,
                address,
                city,
                province,
                role:'CUSTOMER',
                isVerified: false,
                verificationToken,
                verificationTokenExpiry,
            }
        });

        await sendVerificationEmail(email, verificationToken);

        res.status(201).json({
            message: 'User created! Please check your email to verify your account.',
            user: { id: user.userId, email: user.email, createdAt: user.createdAt },
        });
    } catch (error) {
        next(error);
    }
    
}

export const signIn = async(req,res,next)=>{
    try {
        const {email,password}=req.body
        const user = await prisma.user.findUnique({where:{email}})

        if(!user){
            const error = new Error("User is not found");
            error.statusCode = 404;
            throw error;
        }

        // ✅ Cek verifikasi email sebelum login
        if (!user.isVerified) {
            const error = new Error('Email not verified. Please check your inbox.');
            error.statusCode = 403;
            throw error;
        }

        const isPasswordMatch = await bcrypt.compare(password,user.password);

        if(!isPasswordMatch){
            const error = new Error("Password is incorrect");
            error.statusCode = 401;
            throw error;
        }

        const token = jwt.sign(
            {userId:user.userId, email:user.email},
            process.env.JWT_SECRET,
            { expiresIn:process.env.JWT_EXPIRES_IN }
        );

        res.status(200).json({
            message:'login successful',
            user: { id: user.userId, email: user.email, name: user.name },
            token
        });
    } catch (error) {
        next(error)
    }
}

export const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: 'currentPassword, newPassword, and confirmPassword are required',
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: 'New password and confirmation do not match' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }

        const userId = req.user?.userId;

        if (!userId) {
            const error = new Error('Unauthorized');
            error.statusCode = 401;
            throw error;
        }

        const user = await prisma.user.findUnique({
            where: { userId },
        });

        if (!user) {
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        const isPasswordMatch = await bcrypt.compare(currentPassword, user.password);

        if (!isPasswordMatch) {
            const error = new Error('Current password is incorrect');
            error.statusCode = 401;
            throw error;
        }

        const isSamePassword = await bcrypt.compare(newPassword, user.password);
        if (isSamePassword) {
            return res.status(400).json({ message: 'New password must be different from current password' });
        }

        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await prisma.user.update({
            where: { userId },
            data: { password: hashedPassword },
        });

        return res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
        next(error);
    }
}

export const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'email is required' });
        }

        const user = await prisma.user.findUnique({ where: { email } });

        if (user) {
            const rawToken = crypto.randomBytes(32).toString('hex');
            const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
            const tokenExpiry = new Date(Date.now() + 30 * 60 * 1000);

            await prisma.user.update({
                where: { userId: user.userId },
                data: {
                    resetPasswordToken: hashedToken,
                    resetPasswordTokenExpiry: tokenExpiry,
                },
            });

            await sendPasswordResetEmail(email, rawToken);
        }

        return res.status(200).json({
            message: 'If the email exists, a reset link has been sent',
        });
    } catch (error) {
        next(error);
    }
}

export const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword, confirmPassword } = req.body;

        if (!token || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: 'token, newPassword, and confirmPassword are required',
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: 'New password and confirmation do not match' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }

        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await prisma.user.findFirst({
            where: {
                resetPasswordToken: hashedToken,
                resetPasswordTokenExpiry: { gt: new Date() },
            },
        });

        if (!user) {
            return res.status(400).json({ message: 'Token is invalid or has expired' });
        }

        const isSamePassword = await bcrypt.compare(newPassword, user.password);
        if (isSamePassword) {
            return res.status(400).json({ message: 'New password must be different from current password' });
        }

        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await prisma.user.update({
            where: { userId: user.userId },
            data: {
                password: hashedPassword,
                resetPasswordToken: null,
                resetPasswordTokenExpiry: null,
            },
        });

        return res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
        next(error);
    }
}

export const verifyEmail = async(req, res) => {
    const { token } = req.query;

    if (!token || typeof token !== 'string') {
        return res.redirect(
            buildVerifyRedirectUrl(
                'error',
                'Verification token is missing',
                'Silakan buka ulang tautan verifikasi dari email Anda.'
            )
        );
    }

    try {
        const user = await prisma.user.findFirst({
            where: {
                verificationToken: token,
                verificationTokenExpiry: { gt: new Date() },
            },
        });

        if (!user) {
            return res.redirect(
                buildVerifyRedirectUrl(
                    'error',
                    'Token is invalid or has expired',
                    'Jika token kadaluarsa, kirim ulang dari halaman login.'
                )
            );
        }

        await prisma.user.update({
            where: { userId: user.userId },
            data: {
                isVerified: true,
                verificationToken: null,
                verificationTokenExpiry: null,
            },
        });

        return res.redirect(
            buildVerifyRedirectUrl(
                'success',
                'Email verified successfully! You can now sign in.',
                'Sekarang Anda bisa masuk dan mulai berbelanja di BeliBiji.'
            )
        );
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Verifikasi gagal.';
        return res.redirect(
            buildVerifyRedirectUrl(
                'error',
                message,
                'Jika token kadaluarsa, kirim ulang dari halaman login.'
            )
        );
    }
}

export const resendVerification = async(req, res, next) => {
    try {
        const { email } = req.body;

        const user = await prisma.user.findFirst({
        where: { email, isVerified: false },
        });

        if (!user) {
        const error = new Error('User not found or already verified');
        error.statusCode = 404;
        throw error;
        }

        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await prisma.user.update({
        where: { userId: user.userId },
        data: { verificationToken, verificationTokenExpiry },
        });

        await sendVerificationEmail(email, verificationToken);

        res.status(200).json({ message: 'Verification email resent successfully.' });
    } catch (error) {
        next(error);
    }
}
