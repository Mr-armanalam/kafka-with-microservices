import { NextFunction, Request, Response } from "express";
import { AppError } from "../error/AppError";


// read GATEWAY_SECRET from env
// compare to incoming x-gateway-secret
// match -> next() : missing/mismatch => 403
export const requireGatewaySecret = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const expect = process.env.GATEWAY_SECRET;

    if(!expect) {
        return next(new AppError(500,  'GATEWAY_SECRET is not coming'))
    }

    const incoming = req.header('x-gateway-secret');

    if(!incoming || incoming !== expect) {
        return next(new AppError(403, 'forbidden'));
    }
     next()
}