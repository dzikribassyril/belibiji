import bcrypt from 'bcryptjs'; 
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import crypto from 'crypto';
import { sendVerificationEmail } from '../services/emailService.js';

const frontendBaseUrl ='http://localhost:3000';

const buildVerifyRedirectUrl = (status, message, detail) => {
    const redirectUrl = new URL('/auth/verify', frontendBaseUrl);
    redirectUrl.searchParams.set('status', status);
    if (message) redirectUrl.searchParams.set('message', message);
    if (detail) redirectUrl.searchParams.set('detail', detail);
    return redirectUrl.toString();
};
export const signUp = async(req,res,next)=>{
    try {
        const { name,email,password,phone,address,city,province } = req.body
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