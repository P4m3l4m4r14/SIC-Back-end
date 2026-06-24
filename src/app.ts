import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { userRoutes } from './routes/userRoutes';
import { driverRoutes } from './routes/driverRoutes';
import { carRoutes } from './routes/carRoutes';
import { evaluationRoutes } from './routes/evaluationRoutes';
import { caronaRoutes } from './routes/caronaRoutes';
import { profileRoutes } from './routes/profileRoutes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', userRoutes);
app.use('/drivers', driverRoutes);
app.use('/cars', carRoutes);
app.use('/caronas', evaluationRoutes);
app.use('/caronas', caronaRoutes);
app.use('/perfil', profileRoutes);


app.use((error: Error, req: Request, res: Response, next: NextFunction): void => {
    console.error('Unhandled server error:', error);
    res.status(500).json({
        status: 'error',
        message: 'Erro interno do servidor.',
    });
});

export { app };
