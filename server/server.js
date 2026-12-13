import 'dotenv/config';
import express from 'express'
import cors from 'cors'
import userRouter from './routes/userRoutes.js';
import connectDB from './configs/mongodb.js';
import imageRouter from './routes/imageRoutes.js';

const PORT = process.env.PORT || 4000
const app = express();
await connectDB()

app.use(express.json({ limit: '1mb' }))
app.use(cors())

app.use('/api/user', userRouter)
app.use('/api/image', imageRouter)

app.get('/', (req, res) => res.send("API Working"))

// Fallback error handler so the client always gets JSON
app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({ success: false, message: err.message || 'Server error' })
})

app.listen(PORT, () => console.log('Server running on port ' + PORT));
