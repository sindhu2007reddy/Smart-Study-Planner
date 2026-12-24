
import express from 'express';
import StudySession from '../models/StudySession.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply authentication to all session routes
router.use(authMiddleware);

// 1. Get all study sessions
router.get('/', async (req, res) => {
    try {
        const sessions = await StudySession.find({
            user: req.user.id
        }).sort({ date: 1 });

        res.status(200).json(sessions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. Create a new study session
router.post('/', async (req, res) => {
    try {
        const {
            subject,
            topic,
            date,
            duration,
            reminderTime,
            status
        } = req.body;

        if (!subject?.trim() || !topic?.trim() || !date || !duration) {
            return res.status(400).json({
                message: 'Subject, topic, date, and duration are required'
            });
        }

        const session = await StudySession.create({
            user: req.user.id,
            subject,
            topic,
            date,
            duration,
            reminderTime,
            status
        });

        res.status(201).json({
            message: 'Study session created successfully',
            session
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 3. Update a study session
router.put('/:id', async (req, res) => {
    try {
        const allowedFields = [
            'subject',
            'topic',
            'date',
            'duration',
            'reminderTime',
            'status'
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const session = await StudySession.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!session) {
            return res.status(404).json({
                message: 'Study session not found'
            });
        }

        res.status(200).json({
            message: 'Study session updated successfully',
            session
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 4. Delete a study session
router.delete('/:id', async (req, res) => {
    try {
        const session = await StudySession.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                message: 'Study session not found'
            });
        }

        res.status(200).json({
            message: 'Study session deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
