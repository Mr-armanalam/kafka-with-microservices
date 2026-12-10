import { AppError } from "./AppError";
import {Request, Response, NextFunction} from "express";




export function errorHandler(
    err: Error, 
    _req: Request,
    res: Response,
    _next: NextFunction
) {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            status: "false",
            message: err.message
        });
    } 

    // logger.error

    return res.status(500).json({
        status: "false",
        message: "Internal server error"
    });
    
}