import { AppError, successResponse } from 'shared';
import * as authService from '../services/auth.service'
import type { Request, Response, NextFunction } from 'express'
import { findByEmail } from '../repositories/user.repo';


export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const user = await authService.register(req.body);
        successResponse(res, (user), 201)
    } catch (error) {
        next(error)
    }
}


export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
       const result = await authService.login(req.body);
       successResponse(res, result) 
    } catch (error) {
       next(error) 
    }
}


export const getMe = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.header("x-user-id");
        if(!userId) {
            throw new AppError(401, 'Missing x-user-id header');
        }        

        const user = await authService.getMe(userId);
        successResponse(res, user);
    } catch (error) {
        next(error)
    }
}