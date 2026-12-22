import 'dotenv/config';
import express from 'express'
import cors from 'cors'
import userRouter from './routes/userRoutes.js';
import connectDB from './configs/mongodb.js';
import imageRouter from './routes/imageRoutes.js';

const PORT = process.env.PORT || 4000
const app = express();
app.set('trust proxy', 1) // Vercel sits behind a proxy; needed for correct client IPs

app.use(express.json({ limit: '1mb' }))
app.use(cors())

// Make sure the DB is connected before handling any request (needed on serverless)
app.use(async (req, res, next) => {
    try {
        await connectDB()
        next()
    } catch (error) {
        next(error)
    }
})

app.use('/api/user', userRouter)
app.use('/api/image', imageRouter)

app.get('/', (req, res) => res.send("API Working"))

// Fallback error handler so the client always gets JSON
app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({ success: false, message: err.message || 'Server error' })
})

// Locally we start a server; on Vercel the exported app is used as the handler
if (!process.env.VERCEL) {
    connectDB().catch((err) => console.error('[db] ' + err.message))
    app.listen(PORT, () => console.log('Server running on port ' + PORT));
}

export default app
