import React from 'react'
import { assets, testimonialsData } from '../assets/assets'
import { motion } from 'framer-motion'

const Testimonials = () => (
    <section className='my-24 flex flex-col items-center'>
        <h2 className='section-title'>Loved by creators</h2>
        <p className='section-sub'>What our users are saying</p>
        <div className='mt-10 grid w-full max-w-5xl gap-6 md:grid-cols-3'>
            {testimonialsData.map((t, index) => (
                <motion.figure
                    key={index}
                    className='card flex flex-col p-8'
                    initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                    <div className='flex gap-0.5'>
                        {Array.from({ length: t.stars }).map((_, i) => <img key={i} src={assets.rating_star} alt='' />)}
                    </div>
                    <blockquote className='mt-4 flex-1 text-slate-600 dark:text-slate-300'>"{t.text}"</blockquote>
                    <figcaption className='mt-6 flex items-center gap-3'>
                        <img src={t.image} alt='' className='h-11 w-11 rounded-full object-cover' />
                        <div>
                            <p className='font-semibold'>{t.name}</p>
                            <p className='text-sm text-slate-500'>{t.role}</p>
                        </div>
                    </figcaption>
                </motion.figure>
            ))}
        </div>
    </section>
)

export default Testimonials
