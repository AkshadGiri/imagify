import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContext'
import { downloadImage, slugify } from '../utils/download'

const PAGE_SIZE = 12

const History = () => {
  const { backendUrl, token, imageUrl, models, handleAuthError } = useContext(AppContext)
  const navigate = useNavigate()

  const [images, setImages] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [preview, setPreview] = useState(null)

  const modelName = (id) => models.find(m => m.id === id)?.name || id

  const load = async (p = page) => {
    setLoading(true)
    try {
      const { data } = await axios.get(`${backendUrl}/api/image/history`, { params: { page: p, limit: PAGE_SIZE }, headers: { token } })
      if (data.success) {
        setImages(data.images)
        setPages(Math.max(1, data.pages))
        setTotal(data.total)
      } else toast.error(data.message)
    } catch (error) {
      if (!handleAuthError(error)) toast.error(error.message)
    }
    setLoading(false)
  }

  useEffect(() => { load(page) }, [page])

  const onDownload = async (img) => {
    try {
      await downloadImage(imageUrl(img._id), `imagify-${slugify(img.prompt)}`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const onDelete = async (img) => {
    if (!window.confirm('Delete this image permanently?')) return
    try {
      const { data } = await axios.delete(`${backendUrl}/api/image/${img._id}`, { headers: { token } })
      if (data.success) {
        toast.success('Image deleted')
        setPreview(null)
        // Go back a page if we just emptied the current one
        if (images.length === 1 && page > 1) setPage(page - 1)
        else load(page)
      } else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const reuse = (prompt) => navigate(`/result?prompt=${encodeURIComponent(prompt)}`)

  const filtered = search ? images.filter(i => i.prompt.toLowerCase().includes(search.toLowerCase())) : images

  return (
    <div className='py-8'>
      <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-end'>
        <div>
          <h1 className='text-3xl font-semibold'>My images</h1>
          <p className='mt-1 text-slate-500 dark:text-slate-400'>{total} image{total === 1 ? '' : 's'} generated</p>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} className='input sm:max-w-xs' placeholder='Search prompts on this page...' />
      </div>

      {loading ? (
        <div className='mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'>
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className='aspect-square animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800' />)}
        </div>
      ) : images.length === 0 ? (
        <div className='card mt-8 flex flex-col items-center gap-4 p-12 text-center'>
          <p className='text-lg font-medium'>No images yet</p>
          <p className='text-slate-500'>Everything you generate will be saved here.</p>
          <button onClick={() => navigate('/result')} className='btn-primary'>Generate your first image</button>
        </div>
      ) : (
        <>
          <div className='mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'>
            {filtered.map(img => (
              <div key={img._id} className='group card relative overflow-hidden p-0'>
                <button onClick={() => setPreview(img)} className='block w-full'>
                  <img src={imageUrl(img._id)} alt={img.prompt} loading='lazy' className='aspect-square w-full object-cover transition duration-300 group-hover:scale-105' />
                </button>
                <div className='pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10 text-white opacity-0 transition group-hover:opacity-100'>
                  <p className='line-clamp-2 text-xs'>{img.prompt}</p>
                  <div className='pointer-events-auto mt-2 flex gap-2'>
                    <button onClick={() => onDownload(img)} className='rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-900 hover:bg-white'>Download</button>
                    <button onClick={() => reuse(img.prompt)} className='rounded-full bg-white/20 px-3 py-1 text-xs hover:bg-white/30'>Reuse</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && <p className='mt-8 text-center text-slate-500'>No prompts on this page match "{search}".</p>}

          {pages > 1 && (
            <div className='mt-10 flex items-center justify-center gap-3'>
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className='btn-secondary px-4 py-2 text-sm'>Previous</button>
              <span className='text-sm text-slate-500'>Page {page} of {pages}</span>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className='btn-secondary px-4 py-2 text-sm'>Next</button>
            </div>
          )}
        </>
      )}

      {preview && (
        <div onMouseDown={e => e.target === e.currentTarget && setPreview(null)} className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm'>
          <div className='card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden bg-white dark:bg-slate-900 md:flex-row'>
            <img src={imageUrl(preview._id)} alt={preview.prompt} className='max-h-[60vh] w-full bg-black object-contain md:max-h-[90vh] md:w-3/5' />
            <div className='flex flex-1 flex-col gap-4 overflow-y-auto p-6'>
              <div className='flex items-start justify-between gap-4'>
                <h2 className='text-lg font-semibold'>Image details</h2>
                <button onClick={() => setPreview(null)} className='text-2xl leading-none text-slate-400 hover:text-slate-600' aria-label='Close'>×</button>
              </div>
              <div>
                <p className='text-xs uppercase tracking-wide text-slate-400'>Prompt</p>
                <p className='mt-1 text-sm'>{preview.prompt}</p>
              </div>
              <div className='grid grid-cols-2 gap-4 text-sm'>
                <div><p className='text-xs uppercase tracking-wide text-slate-400'>Model</p><p className='mt-1'>{modelName(preview.model)}</p></div>
                <div><p className='text-xs uppercase tracking-wide text-slate-400'>Created</p><p className='mt-1'>{new Date(preview.createdAt).toLocaleString()}</p></div>
              </div>
              <div className='mt-auto flex flex-wrap gap-2'>
                <button onClick={() => onDownload(preview)} className='btn-primary flex-1'>Download</button>
                <button onClick={() => { navigator.clipboard.writeText(preview.prompt); toast.success('Prompt copied') }} className='btn-secondary'>Copy prompt</button>
                <button onClick={() => reuse(preview.prompt)} className='btn-secondary'>Reuse</button>
                <button onClick={() => onDelete(preview)} className='btn-secondary !border-red-300 !text-red-600 hover:!bg-red-50 dark:!border-red-500/40 dark:!text-red-400 dark:hover:!bg-red-500/10'>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default History
