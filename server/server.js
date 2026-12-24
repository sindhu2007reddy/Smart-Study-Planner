
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import connectDB from './config/db.js';

dotenv.config();

const app = express();

// Middleware
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
    }
}));

app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.send('Smart Study Planner API is running.');
});
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);

app.use((error, req, res, next) => {
    if (error.message === 'Origin not allowed by CORS') {
        return res.status(403).json({ message: error.message });
    }
    return next(error);
});

// Server configuration
const PORT = process.env.PORT || 5000;

// Check environment variables
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('MONGO_URI and JWT_SECRET must be set');
    process.exit(1);
}

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
