import userModel from "../models/userModel.js"
import transactionModel from "../models/transactionModel.js"
import Razorpay from 'razorpay'
import Stripe from "stripe"
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'

// Single source of truth for plans (prices in CURRENCY units)
export const PLANS = {
    Basic: { credits: 100, amount: 10, desc: 'Best for personal use.' },
    Advanced: { credits: 500, amount: 50, desc: 'Best for creators and small teams.' },
    Business: { credits: 5000, amount: 250, desc: 'Best for business use.' },
}

const currency = () => (process.env.CURRENCY || 'INR').toUpperCase()
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Gateways are created lazily so the server still boots without payment keys
let razorpayInstance, stripeInstance
const getRazorpay = () => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null
    return razorpayInstance ??= new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
}
const getStripe = () => {
    if (!process.env.STRIPE_SECRET_KEY) return null
    return stripeInstance ??= new Stripe(process.env.STRIPE_SECRET_KEY)
}

// Credits a transaction exactly once
const fulfillTransaction = async (transactionId) => {
    const transaction = await transactionModel.findOneAndUpdate(
        { _id: transactionId, payment: false },
        { payment: true },
        { new: true }
    )
    if (!transaction) return false
    await userModel.findByIdAndUpdate(transaction.userId, { $inc: { creditBalance: transaction.credits } })
    return true
}

// Shared validation so the rules match the signup form
const validateSignup = ({ name, email, password }) => {
    if (!name || !email || !password) return 'Please fill in all fields'
    if (name.length < 2 || name.length > 50) return 'Name must be 2-50 characters'
    if (!emailRegex.test(email) || email.length > 254) return 'Enter a valid email address'
    if (password.length < 8) return 'Password must be at least 8 characters'
    if (password.length > 72) return 'Password must be at most 72 characters'
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
        return 'Password needs an uppercase letter, a lowercase letter and a number'
    }
    return null
}

const publicUser = (user) => ({ name: user.name, email: user.email })

const registerUser = async (req, res) => {
    try {
        const name = String(req.body.name || '').trim()
        const email = String(req.body.email || '').trim().toLowerCase()
        const password = String(req.body.password || '')

        const error = validateSignup({ name, email, password })
        if (error) return res.status(400).json({ success: false, message: error })

        if (await userModel.exists({ email })) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists. Please login.' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await userModel.create({ name, email, password: hashedPassword })

        res.status(201).json({ success: true, token: signToken(user._id), user: publicUser(user) })
    } catch (error) {
        // Two signups racing with the same email hit the unique index
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists. Please login.' })
        }
        console.log(error)
        res.status(500).json({ success: false, message: 'Could not create account. Please try again.' })
    }
}

const loginUser = async (req, res) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase()
        const password = String(req.body.password || '')
        if (!email || !password) return res.status(400).json({ success: false, message: 'Please enter your email and password' })

        const user = await userModel.findOne({ email })
        // Same message either way, so attackers can't tell which emails are registered
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' })
        }
        res.json({ success: true, token: signToken(user._id), user: publicUser(user) })
    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: 'Could not login. Please try again.' })
    }
}

const userCredits = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId)
        if (!user) return res.status(401).json({ success: false, message: 'User not found. Login again' })
        res.json({ success: true, credits: user.creditBalance, user: { name: user.name, email: user.email } })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

const paymentConfig = (req, res) => {
    res.json({
        success: true,
        currency: currency(),
        razorpay: Boolean(getRazorpay()),
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || null,
        stripe: Boolean(getStripe()),
        plans: Object.entries(PLANS).map(([id, p]) => ({ id, price: p.amount, credits: p.credits, desc: p.desc })),
    })
}

const createTransaction = async (userId, planId, gateway) => {
    const plan = PLANS[planId]
    if (!plan) return null
    return transactionModel.create({ userId, plan: planId, amount: plan.amount, credits: plan.credits, gateway, date: Date.now() })
}

const paymentRazorpay = async (req, res) => {
    try {
        const razorpay = getRazorpay()
        if (!razorpay) return res.json({ success: false, message: 'Razorpay is not configured' })

        const transaction = await createTransaction(req.userId, req.body.planId, 'razorpay')
        if (!transaction) return res.json({ success: false, message: 'Plan not found' })

        const order = await razorpay.orders.create({
            amount: transaction.amount * 100,
            currency: currency(),
            receipt: transaction._id.toString(),
        })
        transaction.orderId = order.id
        await transaction.save()

        res.json({ success: true, order })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.error?.description || error.message })
    }
}

const verifyRazorpay = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.json({ success: false, message: 'Missing payment details' })
        }

        // Verify the signature Razorpay sends back to the checkout handler
        const expected = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')
        const valid = expected.length === razorpay_signature.length &&
            crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature))
        if (!valid) return res.json({ success: false, message: 'Payment verification failed' })

        const transaction = await transactionModel.findOne({ orderId: razorpay_order_id, gateway: 'razorpay' })
        if (!transaction) return res.json({ success: false, message: 'Transaction not found' })

        const credited = await fulfillTransaction(transaction._id)
        res.json(credited
            ? { success: true, message: 'Credits Added' }
            : { success: false, message: 'Payment already verified' })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const paymentStripe = async (req, res) => {
    try {
        const stripe = getStripe()
        if (!stripe) return res.json({ success: false, message: 'Stripe is not configured' })

        const origin = req.headers.origin || process.env.CLIENT_URL || 'http://localhost:5173'
        const transaction = await createTransaction(req.userId, req.body.planId, 'stripe')
        if (!transaction) return res.json({ success: false, message: 'Plan not found' })

        const session = await stripe.checkout.sessions.create({
            mode: 'payment',
            line_items: [{
                price_data: {
                    currency: currency().toLowerCase(),
                    product_data: { name: `Imagify ${transaction.plan} - ${transaction.credits} credits` },
                    unit_amount: transaction.amount * 100,
                },
                quantity: 1,
            }],
            metadata: { transactionId: transaction._id.toString() },
            success_url: `${origin}/verify?transactionId=${transaction._id}`,
            cancel_url: `${origin}/verify?transactionId=${transaction._id}&cancelled=true`,
        })
        transaction.orderId = session.id
        await transaction.save()

        res.json({ success: true, session_url: session.url })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const verifyStripe = async (req, res) => {
    try {
        const stripe = getStripe()
        if (!stripe) return res.json({ success: false, message: 'Stripe is not configured' })

        const transaction = await transactionModel.findOne({ _id: req.body.transactionId, userId: req.userId, gateway: 'stripe' })
        if (!transaction) return res.json({ success: false, message: 'Transaction not found' })
        if (transaction.payment) return res.json({ success: true, message: 'Credits already added' })

        // Ask Stripe whether the session was actually paid; never trust the redirect URL
        const session = await stripe.checkout.sessions.retrieve(transaction.orderId)
        if (session.payment_status !== 'paid') return res.json({ success: false, message: 'Payment not completed' })

        await fulfillTransaction(transaction._id)
        res.json({ success: true, message: 'Credits Added' })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const userTransactions = async (req, res) => {
    try {
        const transactions = await transactionModel.find({ userId: req.userId, payment: true }).sort({ date: -1 }).limit(50)
        res.json({ success: true, transactions })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

export {
    registerUser, loginUser, userCredits, paymentConfig, userTransactions,
    paymentRazorpay, verifyRazorpay, paymentStripe, verifyStripe,
}
