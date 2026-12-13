import express from 'express'
import {
    userCredits, paymentConfig, userTransactions,
    paymentRazorpay, verifyRazorpay, registerUser, loginUser, paymentStripe, verifyStripe
} from '../controllers/UserController.js'
import authUser from '../middlewares/auth.js'

const userRouter = express.Router()

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/credits', authUser, userCredits)
userRouter.get('/payment-config', paymentConfig)
userRouter.get('/transactions', authUser, userTransactions)
userRouter.post('/pay-razor', authUser, paymentRazorpay)
userRouter.post('/verify-razor', authUser, verifyRazorpay)
userRouter.post('/pay-stripe', authUser, paymentStripe)
userRouter.post('/verify-stripe', authUser, verifyStripe)

export default userRouter
