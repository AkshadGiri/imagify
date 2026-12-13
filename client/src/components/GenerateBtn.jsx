import React, { useContext } from 'react'
import { motion } from 'framer-motion'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'

const GenerateBtn = () => {
    const { user, setShowLogin } = useContext(AppContext)
    const navigate = useNavigate()

    const onClickHandler = () => {
        window.scrollTo(0, 0)
        user ? navigate('/result') : setShowLogin(true)
    }

    return (
        <motion.section
            className='relative my-16 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-fuchsia-600 to-orange-500 px-6 py-16 text-center text-white shadow-2xl'
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
        >
            <h2 className='text-3xl font-semibold sm:text-4xl'>See the magic. Try it now.</h2>
            <p className='mx-auto mt-3 max-w-md text-white/80'>New accounts get 5 free credits. No card required.</p>
            <button onClick={onClickHandler} className='mt-8 inline-flex items-center gap-2 rounded-full bg-white px-10 py-3 font-medium text-slate-900 transition hover:scale-105'>
                Generate images <img className='h-5' src={assets.star_group} alt='' />
            </button>
        </motion.section>
    )
}

export default GenerateBtn
