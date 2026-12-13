import React, { useContext, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import { downloadImage, slugify } from '../utils/download'

const SUGGESTIONS = [
  'A cozy cabin in a snowy forest at night, warm lights, cinematic',
  'Cyberpunk street market in the rain, neon reflections, ultra detailed',
  'A cute corgi astronaut floating in space, digital art',
  'Minimalist product photo of a perfume bottle on pastel background',
  'Ancient Indian temple at sunrise, misty, golden hour, photorealistic',
  'Watercolor painting of a lighthouse on a cliff during a storm',
]

const SIZES = [
  { id: 'square', label: 'Square', ratio: '1:1' },
  { id: 'portrait', label: 'Portrait', ratio: '3:4' },
  { id: 'landscape', label: 'Landscape', ratio: '4:3' },
]

const Result = () => {
  const { generateImage, models, credit } = useContext(AppContext)
  const [searchParams] = useSearchParams()

  const [input, setInput] = useState(searchParams.get('prompt') || '')
  const [model, setModel] = useState('pollinations-flux')
  const [size, setSize] = useState('square')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null) // { src, prompt }
  const [recent, setRecent] = useState([])

  const available = models.filter(m => m.available)
  const selected = models.find(m => m.id === model)

  useEffect(() => {
    if (available.length && !available.some(m => m.id === model)) setModel(available[0].id)
  }, [models])

  const onSubmitHandler = async (e) => {
    e?.preventDefault()
    const prompt = input.trim()
    if (!prompt) return toast.info('Describe the image you want first')
    setLoading(true)
    const data = await generateImage(prompt, model, size)
    if (data?.resultImage) {
      const item = { src: data.resultImage, prompt, id: data.image?._id }
      setResult(item)
      setRecent(r => [item, ...r].slice(0, 8))
    }
    setLoading(false)
  }

  const onDownload = async () => {
    try {
      await downloadImage(result.src, `imagify-${slugify(result.prompt)}`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const sizeClass = { square: 'aspect-square', portrait: 'aspect-[3/4]', landscape: 'aspect-[4/3]' }[size]

  return (
    <motion.div className='grid gap-8 py-8 lg:grid-cols-[minmax(0,420px)_1fr]'
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
    >
      {/* Controls */}
      <form onSubmit={onSubmitHandler} className='card flex h-fit flex-col gap-6 p-6 lg:sticky lg:top-24'>
        <div>
          <h1 className='text-2xl font-semibold'>Create an image</h1>
          <p className='mt-1 text-sm text-slate-500 dark:text-slate-400'>You have <b className='text-brand-600 dark:text-brand-300'>{credit}</b> credits left.</p>
        </div>

        <div>
          <label className='mb-2 block text-sm font-medium'>Prompt</label>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) onSubmitHandler(e) }}
            rows={5}
            maxLength={1000}
            className='input resize-none'
            placeholder='Describe what you want to see...'
          />
          <div className='mt-2 flex items-center justify-between text-xs text-slate-400'>
            <button type='button' onClick={() => setInput(SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)])} className='font-medium text-brand-600 hover:underline dark:text-brand-300'>
              Surprise me
            </button>
            <span>{input.length}/1000</span>
          </div>
        </div>

        <div>
          <label className='mb-2 block text-sm font-medium'>Model</label>
          <div className='grid gap-2'>
            {models.length === 0 && <p className='text-sm text-slate-400'>Loading models...</p>}
            {models.map(m => (
              <button
                type='button'
                key={m.id}
                disabled={!m.available}
                onClick={() => setModel(m.id)}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${model === m.id
                  ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20 dark:bg-brand-500/10'
                  : 'border-slate-200 hover:border-brand-300 dark:border-slate-700'}`}
              >
                <div>
                  <p className='text-sm font-medium'>{m.name}</p>
                  <p className='text-xs text-slate-500 dark:text-slate-400'>{m.available ? m.description : 'Not configured on server'}</p>
                </div>
                <span className='shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium dark:bg-slate-800'>{m.cost} cr</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className='mb-2 block text-sm font-medium'>Aspect ratio</label>
          <div className='grid grid-cols-3 gap-2'>
            {SIZES.map(s => (
              <button type='button' key={s.id} onClick={() => setSize(s.id)}
                className={`rounded-xl border py-2 text-sm transition ${size === s.id ? 'border-brand-500 bg-brand-50 font-medium text-brand-700 dark:bg-brand-500/10 dark:text-brand-200' : 'border-slate-200 hover:border-brand-300 dark:border-slate-700'}`}>
                {s.label}<span className='block text-xs text-slate-400'>{s.ratio}</span>
              </button>
            ))}
          </div>
          {model === 'clipdrop' && <p className='mt-2 text-xs text-slate-400'>ClipDrop always returns 1024×1024.</p>}
        </div>

        <button type='submit' disabled={loading || !selected?.available} className='btn-primary w-full py-3'>
          {loading ? 'Generating...' : <>Generate · {selected?.cost ?? 1} credit{selected?.cost > 1 ? 's' : ''} <img className='h-5' src={assets.star_group} alt='' /></>}
        </button>
        <p className='-mt-3 text-center text-xs text-slate-400'>Tip: press Ctrl + Enter to generate</p>
      </form>

      {/* Preview */}
      <div className='flex flex-col gap-6'>
        <div className='card flex items-center justify-center p-4'>
          <div className={`relative w-full max-w-xl overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 ${result && !loading ? '' : sizeClass}`}>
            {loading && (
              <div className='absolute inset-0 flex flex-col items-center justify-center gap-4'>
                <div className='absolute inset-0 animate-pulse bg-gradient-to-br from-brand-200/50 via-fuchsia-200/40 to-orange-200/40 dark:from-brand-500/20 dark:via-fuchsia-500/10 dark:to-orange-500/10' />
                <div className='relative h-12 w-12 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600' />
                <p className='relative text-sm text-slate-600 dark:text-slate-300'>Painting your idea... this can take up to a minute</p>
              </div>
            )}
            {!loading && result && <img className='w-full' src={result.src} alt={result.prompt} />}
            {!loading && !result && (
              <div className='absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-slate-400'>
                <img className='mb-4 w-24 rounded-xl opacity-70' src={assets.sample_img_1} alt='' />
                <p>Your image will appear here</p>
              </div>
            )}
          </div>
        </div>

        {result && !loading && (
          <div className='flex flex-wrap items-center justify-center gap-3'>
            <button onClick={onDownload} className='btn-primary'>
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3' /></svg>
              Download
            </button>
            <button onClick={onSubmitHandler} className='btn-secondary'>Regenerate</button>
            <button onClick={() => { setResult(null); setInput('') }} className='btn-secondary'>New prompt</button>
            <Link to='/history' className='btn-secondary'>View history</Link>
          </div>
        )}

        {recent.length > 1 && (
          <div>
            <h2 className='mb-3 text-sm font-medium text-slate-500'>This session</h2>
            <div className='grid grid-cols-4 gap-3 sm:grid-cols-8'>
              {recent.map((r, i) => (
                <button key={i} onClick={() => { setResult(r); setInput(r.prompt) }} className='overflow-hidden rounded-lg ring-1 ring-black/5 transition hover:scale-105'>
                  <img src={r.src} alt={r.prompt} className='aspect-square w-full object-cover' />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default Result
