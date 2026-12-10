import { AppError } from "shared";
import { createUser, findByEmail, findById } from "../repositories/user.repo"
import { LoginInput, RegisterInput } from "../schema/auth.schema"
import  bcrypt  from 'bcryptjs'
import { convertToPublicUser } from "../utils/auth.utils";
import { signToken } from "../utils/jwt";


export const register = async(input:RegisterInput) =>{
    const exists = await findByEmail(input.email);

    if(exists) {
        throw new AppError(400, "Email already registered")
    }

    const passwordHash =  await bcrypt.hash(input.password, 10)
    const user = await createUser({
        name: input.name,
        email: input.email,
        passwordHash: passwordHash,
        role: 'USER'
    })

    return convertToPublicUser(user);
}  

export const login = async (input: LoginInput) => {
    
    const user = await findByEmail(input.email);

    if(!user) {
        throw new AppError(401, 'Invalid email or password');
    }

    const valid = await bcrypt.compare(input.password, user.password_hash);
    
    if(!valid) {
        throw new AppError(401, 'Invalid email or password');
    }

    const token = signToken({userId: user.id, role: user.role});

    return {
        token,
        user : convertToPublicUser(user)
    }
}


export const getMe = async (userId: string) => {
    const user = await findById(userId);

    if(!user) {
        throw new AppError(404, "User now Found");
    }

    return convertToPublicUser(user);
}



