import React, { useContext, useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import ThemeToggle from './ThemeToggle'
import Logo from './Logo'

const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-300'}`

const Navbar = () => {
    const { setShowLogin, user, credit, logout } = useContext(AppContext)
    const [menuOpen, setMenuOpen] = useState(false)
    const menuRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
        document.addEventListener('mousedown', close)
        return () => document.removeEventListener('mousedown', close)
    }, [])

    const go = (path) => { setMenuOpen(false); navigate(path) }

    return (
        <header className='sticky top-0 z-30 -mx-4 mb-2 border-b border-transparent bg-slate-50/70 px-4 py-4 backdrop-blur-md dark:bg-slate-950/70 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12'>
            <nav className='flex items-center justify-between gap-4'>
                <Logo />

                {user && (
                    <div className='hidden items-center gap-6 md:flex'>
                        <NavLink to='/result' className={linkClass}>Generate</NavLink>
                        <NavLink to='/history' className={linkClass}>My Images</NavLink>
                        <NavLink to='/buy' className={linkClass}>Pricing</NavLink>
                    </div>
                )}

                <div className='flex items-center gap-2 sm:gap-3'>
                    <ThemeToggle />
                    {user ? (
                        <>
                            <button onClick={() => navigate('/buy')} className='flex items-center gap-2 rounded-full bg-brand-100 px-3 py-2 text-xs font-medium text-brand-700 transition hover:bg-brand-200 dark:bg-brand-500/15 dark:text-brand-200 dark:hover:bg-brand-500/25 sm:px-5 sm:text-sm'>
                                <img className='w-4 sm:w-5' src={assets.credit_star} alt='' />
                                <span>{credit} <span className='max-sm:hidden'>credits</span></span>
                            </button>
                            <div className='relative' ref={menuRef}>
                                <button onClick={() => setMenuOpen(o => !o)} className='grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 font-semibold uppercase text-white shadow' aria-label='Account menu'>
                                    {user.name?.[0] || 'U'}
                                </button>
                                {menuOpen && (
                                    <div className='card absolute right-0 top-12 w-56 overflow-hidden p-1 text-sm shadow-xl'>
                                        <div className='border-b border-slate-200 px-3 py-2 dark:border-slate-800'>
                                            <p className='font-medium'>{user.name}</p>
                                            {user.email && <p className='truncate text-xs text-slate-500'>{user.email}</p>}
                                        </div>
                                        <button onClick={() => go('/result')} className='w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800'>Generate</button>
                                        <button onClick={() => go('/history')} className='w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800'>My Images</button>
                                        <button onClick={() => go('/buy')} className='w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800'>Buy credits</button>
                                        <button onClick={() => { setMenuOpen(false); logout(); navigate('/') }} className='w-full rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10'>Logout</button>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <button onClick={() => navigate('/buy')} className='px-2 text-sm font-medium text-slate-600 hover:text-brand-600 dark:text-slate-300'>Pricing</button>
                            <button onClick={() => setShowLogin(true)} className='btn-primary px-5 py-2 text-sm sm:px-7'>Login</button>
                        </>
                    )}
                </div>
            </nav>
        </header>
    )
}

export default Navbar
