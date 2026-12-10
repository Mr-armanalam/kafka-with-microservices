import { Router } from "express";
import { validationBody as validateBody } from "shared";
import { loginSchema, registerSchema } from "../schema/auth.schema";
import * as authController from '../controllers/auth.controller'



const router = Router();

router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', validateBody(loginSchema), authController.login);
router.get('/me', authController.getMe);


export default router;