import { NextFunction, Request, Response } from "express";
import { AppError, verifyToken } from "shared";
import { getAllowedRole, isPublicRoute } from "../rbac";


const IDENTITY_HEADERS = [
    'x-user-id',
    'x-user-role',
    'x-gateway-secret'
] as const;


// trust any headers receive from client -> BIG NO
// B2C -> :3000/auth/me -H  authorization: Bearer <arman-token>
// -H -> x-user-id -> john-user-id

const stripIdentityHeaders = (req: Request) => {
    for (const header of IDENTITY_HEADERS) {
        delete req.headers[header]
    }
}


// Proves to auth service -> this req  came through the gateway

const attachGatewaySecret = (req: Request) => {
    const secret = process.env.GATEWAY_SECRET;

    if(!secret) {
        throw new AppError(500, 'GATEWAY_SECRET is not set/configured')
    }

    req.headers['x-gateway-secret'] = secret;
}


const requestPath = (req: Request) => {
    
    const combined = `${req.baseUrl}${req.path}`

    if(combined.length > 1 && combined.endsWith('/')) {
        return combined.slice(0, -1)
    }

    return combined || '/'
}


const attachUserHeaders = (req: Request, userId: string, role: string) => {
    req.headers['x-user-id']= userId;
    req.headers['x-user-role'] = role;
}

// main middleware
// run on every /auth request before the proxy forwared to auth service


export const gatewayAuth = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
try {
    
        // strip/remove the identity headers
        stripIdentityHeaders(req);
        attachGatewaySecret(req);
    
        const path = requestPath(req);
    
        // if this path is a public route we are going to bypass we don not need auth
        
        if (isPublicRoute(req.method, path)) {
            return next();
        }
        
        const authHeader = req.header('authorization')
    
        if(!authHeader?.startsWith('Bearer ')) {
            throw new AppError(401, 'Missing or invalid auth token')
        };
    
        const token = authHeader.slice('Bearer '.length).trim();
        const payload = verifyToken(token)
    
    
        // RBAC ->  is this role allowed on this method + on this path
    
        const allowedRole = getAllowedRole(req.method, path)
    
        if(!allowedRole) {
            throw new AppError(404, 'Route not found')
        }
    
        //forbidden
    
        if(!allowedRole.includes(payload.role)){
            throw new AppError(403, 'Forbidded, you do not have access to this route')
        }
    
        attachUserHeaders(req, payload.userId, payload.role)
        next();

} catch (err) {
    if (err instanceof AppError) {
        return next(err)
    }

    // in some reason jwt.verify fails - generic 401
    return new AppError(401, 'Invalid or expired token')
}
}