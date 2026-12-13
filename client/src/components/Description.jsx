import React from 'react'
import { assets } from '../assets/assets'
import { motion } from 'framer-motion'

const features = [
    ['Multiple AI models', 'Switch between Flux, Turbo, ClipDrop and more.'],
    ['Your own gallery', 'Every image is saved to your history automatically.'],
    ['One-click download', 'Grab full-resolution files whenever you need them.'],
    ['Light & dark mode', 'Easy on the eyes, day or night.'],
]

const Description = () => (
    <motion.section
        className='my-24 flex flex-col items-center'
        initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
    >
        <h2 className='section-title'>Create AI images</h2>
        <p className='section-sub'>Turn your imagination into visuals</p>

        <div className='mt-12 grid items-center gap-10 md:grid-cols-2'>
            <img src={assets.sample_img_1} className='w-full max-w-md justify-self-center rounded-3xl shadow-2xl ring-1 ring-black/5' alt='Example AI image' />
            <div>
                <h3 className='text-3xl font-semibold leading-tight'>Introducing the AI-powered text to image generator</h3>
                <p className='mt-4 text-slate-600 dark:text-slate-400'>
                    Type a prompt and our models turn it into a high-quality image in seconds - product shots, characters,
                    portraits, or concepts that don't exist yet.
                </p>
                <ul className='mt-6 grid gap-4 sm:grid-cols-2'>
                    {features.map(([title, text]) => (
                        <li key={title} className='card p-4'>
                            <p className='font-medium'>{title}</p>
                            <p className='mt-1 text-sm text-slate-500 dark:text-slate-400'>{text}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    </motion.section>
)

export default Description
