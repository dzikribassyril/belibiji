import bcrypt from 'bcryptjs'; 
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';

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
            }
        });

        const token = jwt.sign(
            {userId:user.userId, email:user.email},
            process.env.JWT_SECRET,
            { expiresIn:process.env.JWT_EXPIRES_IN }
        );

        res.status(201).json({
            message:'user created',
            user: { id: user.userId, email: user.email, createdAt: user.createdAt },
            token
        })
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