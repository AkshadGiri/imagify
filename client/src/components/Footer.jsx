import React from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo'

const Footer = () => (
    <footer className='mt-24 flex flex-col items-center justify-between gap-4 border-t border-slate-200 py-8 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row'>
        <Logo />
        <div className='flex gap-6'>
            <Link to='/result' className='hover:text-brand-600'>Generate</Link>
            <Link to='/history' className='hover:text-brand-600'>My Images</Link>
            <Link to='/buy' className='hover:text-brand-600'>Pricing</Link>
        </div>
        <p>© {new Date().getFullYear()} Imagify. All rights reserved.</p>
    </footer>
)

export default Footer
