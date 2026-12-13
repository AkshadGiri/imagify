import React, { useContext } from 'react'
import { motion } from 'framer-motion'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'

const Header = () => {
    const { user, setShowLogin } = useContext(AppContext)
    const navigate = useNavigate()

    const onClickHandler = () => (user ? navigate('/result') : setShowLogin(true))

    return (
        <section className='flex flex-col items-center pt-16 pb-10 text-center sm:pt-24'>
            <motion.div
                className='inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/70 px-5 py-1.5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300'
                initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.6 }}
            >
                <span>Multiple AI models · Download in one click</span>
                <img src={assets.star_icon} alt='' />
            </motion.div>

            <motion.h1
                className='mt-8 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl'
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8 }}
            >
                Turn text into <span className='gradient-text'>stunning images</span> in seconds.
            </motion.h1>

            <motion.p
                className='mt-6 max-w-xl text-lg text-slate-600 dark:text-slate-400'
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8 }}
            >
                Describe anything you can imagine. Pick a model, hit generate, and keep every creation in your personal gallery.
            </motion.p>

            <motion.div className='mt-10 flex flex-wrap justify-center gap-3'
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }}
            >
                <button onClick={onClickHandler} className='btn-primary px-8 py-3 text-base'>
                    Generate images <img className='h-5' src={assets.star_group} alt='' />
                </button>
                <button onClick={() => navigate('/buy')} className='btn-secondary px-8 py-3 text-base'>See pricing</button>
            </motion.div>

            <motion.div
                className='mt-16 grid w-full max-w-3xl grid-cols-3 gap-3 sm:grid-cols-6'
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 1 }}
            >
                {Array.from({ length: 6 }).map((_, index) => (
                    <motion.img
                        key={index}
                        className='aspect-square w-full rounded-xl object-cover shadow-md ring-1 ring-black/5'
                        src={index % 2 === 0 ? assets.sample_img_2 : assets.sample_img_1}
                        alt='Sample generated image'
                        whileHover={{ scale: 1.06, rotate: index % 2 ? 2 : -2 }}
                    />
                ))}
            </motion.div>
            <p className='mt-3 text-sm text-slate-500'>Generated with imagify</p>
        </section>
    )
}

export default Header
