import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/authRoutes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

// Bind routes
app.use('/auth', authRouter);

// Bind global error handler middleware
app.use(errorHandler);

export { app };
