import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import { assets } from '../assets/assets'

const Login = () => {
    const [state, setState] = useState('Login')
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const { backendUrl, setShowLogin, setToken, setUser } = useContext(AppContext)
    const isLogin = state === 'Login'

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const url = backendUrl + (isLogin ? '/api/user/login' : '/api/user/register')
            const { data } = await axios.post(url, isLogin ? { email, password } : { name, email, password })
            if (data.success) {
                setToken(data.token)
                setUser(data.user)
                localStorage.setItem('token', data.token)
                setShowLogin(false)
                toast.success(isLogin ? `Welcome back, ${data.user.name}!` : 'Account created - you got 5 free credits!')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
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

    return (
        <div onMouseDown={(e) => e.target === e.currentTarget && setShowLogin(false)} className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm'>
            <motion.form
                onSubmit={onSubmitHandler}
                className='card relative w-full max-w-sm bg-white p-8 dark:bg-slate-900'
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

                <div className='mt-6 space-y-3'>
                    {!isLogin && <input onChange={e => setName(e.target.value)} value={name} className='input' type='text' placeholder='Full name' required autoFocus />}
                    <input onChange={e => setEmail(e.target.value)} value={email} className='input' type='email' placeholder='Email address' required autoFocus={isLogin} />
                    <input onChange={e => setPassword(e.target.value)} value={password} className='input' type='password' placeholder='Password' minLength={isLogin ? undefined : 8} required />
                </div>

                <button disabled={loading} className='btn-primary mt-6 w-full'>
                    {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create account'}
                </button>

                <p className='mt-5 text-center text-sm text-slate-500 dark:text-slate-400'>
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button type='button' onClick={() => setState(isLogin ? 'Sign Up' : 'Login')} className='font-medium text-brand-600 hover:underline dark:text-brand-300'>
                        {isLogin ? 'Sign up' : 'Login'}
                    </button>
                </p>
            </motion.form>
        </div>
    )
}

export default Login
