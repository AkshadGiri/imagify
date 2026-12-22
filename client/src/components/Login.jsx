import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import { assets } from '../assets/assets'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Same rules the server enforces
const PASSWORD_RULES = [
    { label: 'At least 8 characters', test: (p) => p.length >= 8 },
    { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
    { label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
    { label: 'One number', test: (p) => /\d/.test(p) },
]

const EyeIcon = ({ open }) => (
    <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
        {open
            ? <><path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z' /><circle cx='12' cy='12' r='3' /></>
            : <><path d='M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22' /></>}
    </svg>
)

const PasswordInput = ({ value, onChange, placeholder, autoComplete, show, setShow }) => (
    <div className='relative'>
        <input value={value} onChange={onChange} className='input pr-11' type={show ? 'text' : 'password'} placeholder={placeholder} autoComplete={autoComplete} maxLength={72} required />
        <button type='button' onClick={() => setShow(s => !s)} className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200' aria-label={show ? 'Hide password' : 'Show password'}>
            <EyeIcon open={show} />
        </button>
    </div>
)

const Login = () => {
    const [state, setState] = useState('Login')
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [touched, setTouched] = useState(false)
    const [serverError, setServerError] = useState('')

    const { backendUrl, setShowLogin, setToken, setUser } = useContext(AppContext)
    const isLogin = state === 'Login'

    const rules = PASSWORD_RULES.map(r => ({ ...r, ok: r.test(password) }))
    const passedRules = rules.filter(r => r.ok).length

    const errors = {}
    if (!isLogin && name.trim().length < 2) errors.name = 'Enter your name (at least 2 characters)'
    if (!emailRegex.test(email.trim())) errors.email = 'Enter a valid email address'
    if (isLogin && !password) errors.password = 'Enter your password'
    if (!isLogin && passedRules < rules.length) errors.password = 'Password does not meet all the rules'
    if (!isLogin && confirm !== password) errors.confirm = 'Passwords do not match'
    const valid = Object.keys(errors).length === 0

    const switchMode = () => {
        setState(isLogin ? 'Sign Up' : 'Login')
        setTouched(false)
        setServerError('')
        setPassword('')
        setConfirm('')
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        setTouched(true)
        setServerError('')
        if (!valid) return

        setLoading(true)
        try {
            const url = backendUrl + (isLogin ? '/api/user/login' : '/api/user/register')
            const body = isLogin
                ? { email: email.trim(), password }
                : { name: name.trim(), email: email.trim(), password }
            const { data } = await axios.post(url, body)
            if (data.success) {
                setToken(data.token)
                setUser(data.user)
                localStorage.setItem('token', data.token)
                setShowLogin(false)
                toast.success(isLogin ? `Welcome back, ${data.user.name}!` : 'Account created - you got 5 free credits!')
            } else {
                setServerError(data.message)
            }
        } catch (error) {
            setServerError(error.response?.data?.message || (error.response ? 'Something went wrong. Please try again.' : 'Cannot reach the server. Check your connection.'))
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        document.body.style.overflow = 'hidden'
        const onKey = (e) => e.key === 'Escape' && setShowLogin(false)
        window.addEventListener('keydown', onKey)
        return () => { document.body.style.overflow = 'unset'; window.removeEventListener('keydown', onKey) }
    }, [])

    const FieldError = ({ field }) => touched && errors[field]
        ? <p className='mt-1 text-xs text-red-500'>{errors[field]}</p>
        : null

    const strengthColor = ['bg-slate-300', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'][passedRules]

    return (
        <div onMouseDown={(e) => e.target === e.currentTarget && setShowLogin(false)} className='fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm'>
            <motion.form
                onSubmit={onSubmitHandler}
                noValidate
                className='card relative my-auto w-full max-w-sm bg-white p-8 dark:bg-slate-900'
                initial={{ opacity: 0, y: 30, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
            >
                <button type='button' onClick={() => setShowLogin(false)} className='absolute right-4 top-4 rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800' aria-label='Close'>
                    <img className='h-3 w-3 dark:invert' src={assets.cross_icon} alt='' />
                </button>

                <h1 className='text-center text-2xl font-semibold'>{isLogin ? 'Welcome back' : 'Create account'}</h1>
                <p className='mt-1 text-center text-sm text-slate-500 dark:text-slate-400'>
                    {isLogin ? 'Sign in to keep creating' : 'Get 5 free credits when you sign up'}
                </p>

                {serverError && (
                    <p role='alert' className='mt-5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300'>
                        {serverError}
                    </p>
                )}

                <div className='mt-5 space-y-3'>
                    {!isLogin && (
                        <div>
                            <input onChange={e => setName(e.target.value)} value={name} className='input' type='text' placeholder='Full name' autoComplete='name' maxLength={50} autoFocus />
                            <FieldError field='name' />
                        </div>
                    )}
                    <div>
                        <input onChange={e => setEmail(e.target.value)} value={email} className='input' type='email' placeholder='Email address' autoComplete='email' autoFocus={isLogin} />
                        <FieldError field='email' />
                    </div>
                    <div>
                        <PasswordInput value={password} onChange={e => setPassword(e.target.value)} placeholder='Password'
                            autoComplete={isLogin ? 'current-password' : 'new-password'} show={showPassword} setShow={setShowPassword} />
                        {isLogin && <FieldError field='password' />}
                    </div>

                    {!isLogin && (
                        <>
                            <div>
                                <div className='flex gap-1'>
                                    {rules.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full transition ${i < passedRules ? strengthColor : 'bg-slate-200 dark:bg-slate-700'}`} />)}
                                </div>
                                <ul className='mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-xs'>
                                    {rules.map(r => (
                                        <li key={r.label} className={r.ok ? 'text-green-600 dark:text-green-400' : 'text-slate-400'}>
                                            {r.ok ? '✓' : '○'} {r.label}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <PasswordInput value={confirm} onChange={e => setConfirm(e.target.value)} placeholder='Confirm password'
                                    autoComplete='new-password' show={showPassword} setShow={setShowPassword} />
                                <FieldError field='confirm' />
                            </div>
                        </>
                    )}
                </div>

                <button disabled={loading} className='btn-primary mt-6 w-full'>
                    {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create account'}
                </button>

                <p className='mt-5 text-center text-sm text-slate-500 dark:text-slate-400'>
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button type='button' onClick={switchMode} className='font-medium text-brand-600 hover:underline dark:text-brand-300'>
                        {isLogin ? 'Sign up' : 'Login'}
                    </button>
                </p>
            </motion.form>
        </div>
    )
}

export default Login
