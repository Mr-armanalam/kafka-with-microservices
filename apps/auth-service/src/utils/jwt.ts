import jwt from 'jsonwebtoken';
import { JwtPayload } from '../types/auth.type';


const extractjwtSecret = ():string => {
    const secret = process.env.JWT_SECRET;

    if(!secret) {
        throw new Error('JWT_SECRET is not set');
    }

    return secret;
}

export const signToken = (payload: JwtPayload):string => {
    console.log('signtoken ===============================')
    const expireIn = process.env.JWT_EXPIRES_IN;
    
    return jwt.sign(payload, extractjwtSecret(), {
        expiresIn: expireIn as jwt.SignOptions['expiresIn'],
    })
}


