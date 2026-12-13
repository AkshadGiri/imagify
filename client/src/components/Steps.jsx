import React from 'react'
import { stepsData } from '../assets/assets'
import { motion } from 'framer-motion'

const Steps = () => (
  <section className='my-24 flex flex-col items-center'>
    <h2 className='section-title'>How it works</h2>
    <p className='section-sub'>Transform words into stunning images</p>

    <div className='mt-10 grid w-full max-w-5xl gap-5 md:grid-cols-3'>
      {stepsData.map((item, index) => (
        <motion.div
          key={index}
          className='card p-6 transition hover:-translate-y-1 hover:shadow-lg'
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <div className='flex items-center gap-3'>
            <span className='grid h-11 w-11 place-items-center rounded-xl bg-brand-100 dark:bg-brand-500/15'>
              <img width={24} src={item.icon} alt='' className='dark:invert' />
            </span>
            <span className='text-sm font-medium text-slate-400'>Step {index + 1}</span>
          </div>
          <h3 className='mt-4 text-lg font-semibold'>{item.title}</h3>
          <p className='mt-1 text-sm text-slate-500 dark:text-slate-400'>{item.description}</p>
        </motion.div>
      ))}
    </div>
  </section>
)

export default Steps
