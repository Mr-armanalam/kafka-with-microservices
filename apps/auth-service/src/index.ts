import { config } from "dotenv";
import express from "express";
import { resolve } from "node:path";
import { errorHandler, httpLogger, logger, requireGatewaySecret, successResponse } from "shared";
import authRoutes from './routes/auth.route'


config({path: resolve(process.cwd(), '.env')})
config({path: resolve(process.cwd(), '../../.env')});


const PORT = process.env.AUTH_PORT || 3001;

const app = express();

app.use(httpLogger);
app.use(express.json());


app.get('/health', (req, res) => {
    successResponse(res, {service: 'auth-service'})
});

app.use('/auth', requireGatewaySecret, authRoutes)

app.use(errorHandler);

app.listen(PORT, () => {
    logger.info(`Auth servide is now running on port ${PORT}`)
})