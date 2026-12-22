import express from 'express'
import {
    userCredits, paymentConfig, userTransactions,
    paymentRazorpay, verifyRazorpay, registerUser, loginUser, paymentStripe, verifyStripe
} from '../controllers/UserController.js'
import authUser from '../middlewares/auth.js'
import { rateLimit } from 'express-rate-limit'

// Slow down password guessing and signup spam (per IP)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
})

const userRouter = express.Router()

userRouter.post('/register', authLimiter, registerUser)
userRouter.post('/login', authLimiter, loginUser)
userRouter.get('/credits', authUser, userCredits)
userRouter.get('/payment-config', paymentConfig)
userRouter.get('/transactions', authUser, userTransactions)
userRouter.post('/pay-razor', authUser, paymentRazorpay)
userRouter.post('/verify-razor', authUser, verifyRazorpay)
userRouter.post('/pay-stripe', authUser, paymentStripe)
userRouter.post('/verify-stripe', authUser, verifyStripe)

export default userRouter
