import React, { useContext, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'
import { assets, plans as fallbackPlans } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import { loadScript } from '../utils/download'

const SYMBOLS = { INR: '₹', USD: '$', EUR: '€', GBP: '£' }

const BuyCredit = () => {
  const { backendUrl, loadCreditsData, user, token, setShowLogin, credit, theme } = useContext(AppContext)
  const navigate = useNavigate()

  const [config, setConfig] = useState(null)
  const [busy, setBusy] = useState('') // "<plan>-<gateway>" while a checkout is starting

  useEffect(() => {
    axios.get(backendUrl + '/api/user/payment-config')
      .then(({ data }) => data.success && setConfig(data))
      .catch(() => setConfig({ plans: fallbackPlans, currency: 'INR', razorpay: false, stripe: false }))
  }, [])

  const plans = config?.plans || fallbackPlans
  const symbol = SYMBOLS[config?.currency] || (config?.currency ? config.currency + ' ' : '₹')
  const noGateway = config && !config.razorpay && !config.stripe

  const requireLogin = () => {
    if (!user) { setShowLogin(true); return true }
    return false
  }

  const paymentRazorpay = async (planId) => {
    if (requireLogin()) return
    setBusy(`${planId}-razorpay`)
    try {
      const loaded = await loadScript('https://checkout.razorpay.com/v1/checkout.js')
      if (!loaded) throw new Error('Could not load Razorpay. Check your connection.')

      const { data } = await axios.post(backendUrl + '/api/user/pay-razor', { planId }, { headers: { token } })
      if (!data.success) throw new Error(data.message)

      const { order } = data
      const rzp = new window.Razorpay({
        key: config?.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Imagify',
        description: `${planId} plan credits`,
        order_id: order.id,
        prefill: { name: user.name, email: user.email },
        theme: { color: '#4f46e5' },
        handler: async (response) => {
          try {
            const { data } = await axios.post(backendUrl + '/api/user/verify-razor', response, { headers: { token } })
            if (data.success) {
              await loadCreditsData()
              toast.success('Credits added!')
              navigate('/result')
            } else toast.error(data.message)
          } catch (error) {
            toast.error(error.message)
          }
        },
        modal: { ondismiss: () => setBusy('') },
      })
      rzp.on('payment.failed', (resp) => toast.error(resp.error?.description || 'Payment failed'))
      rzp.open()
    } catch (error) {
      toast.error(error.message)
    }
    setBusy('')
  }

  const paymentStripe = async (planId) => {
    if (requireLogin()) return
    setBusy(`${planId}-stripe`)
    try {
      const { data } = await axios.post(backendUrl + '/api/user/pay-stripe', { planId }, { headers: { token } })
      if (!data.success) throw new Error(data.message)
      window.location.assign(data.session_url)
    } catch (error) {
      toast.error(error.message)
      setBusy('')
    }
  }

  return (
    <motion.div className='py-12 text-center'
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
    >
      <span className='inline-block rounded-full border border-slate-300 px-5 py-1 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300'>Our plans</span>
      <h1 className='section-title mt-4'>Choose the plan that fits you</h1>
      <p className='section-sub'>
        {user ? <>You currently have <b className='text-brand-600 dark:text-brand-300'>{credit}</b> credits.</> : 'One credit = one image on most models. Credits never expire.'}
      </p>

      {noGateway && (
        <p className='mx-auto mt-6 max-w-lg rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200'>
          Payments are not configured on the server yet. Add Razorpay or Stripe keys to <code>server/.env</code>.
        </p>
      )}

      <div className='mx-auto mt-12 grid max-w-5xl gap-6 text-left md:grid-cols-3'>
        {plans.map((item, index) => {
          const popular = item.id === 'Advanced'
          return (
            <div key={item.id} className={`card relative flex flex-col p-8 transition hover:-translate-y-1 hover:shadow-xl ${popular ? 'border-brand-500 ring-2 ring-brand-500/30 dark:border-brand-500' : ''}`}>
              {popular && <span className='absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-600 to-fuchsia-600 px-3 py-1 text-xs font-medium text-white'>Most popular</span>}
              <img width={36} src={assets.logo_icon} alt='' />
              <p className='mt-4 text-lg font-semibold'>{item.id}</p>
              <p className='text-sm text-slate-500 dark:text-slate-400'>{item.desc}</p>
              <p className='mt-6'>
                <span className='text-4xl font-bold'>{symbol}{item.price}</span>
                <span className='text-slate-500'> / {item.credits.toLocaleString()} credits</span>
              </p>
              <p className='mt-1 text-xs text-slate-400'>{symbol}{(item.price / item.credits).toFixed(2)} per credit</p>

              <div className='mt-8 flex flex-col gap-2'>
                {(!config || config.razorpay) && (
                  <button disabled={!!busy} onClick={() => paymentRazorpay(item.id)} className='flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white transition hover:border-brand-400 disabled:opacity-50 dark:border-slate-700'>
                    {busy === `${item.id}-razorpay` ? <span className='text-sm text-slate-600'>Opening...</span> : <img className='h-4' src={assets.razorpay_logo} alt='Pay with Razorpay' />}
                  </button>
                )}
                {(!config || config.stripe) && (
                  <button disabled={!!busy} onClick={() => paymentStripe(item.id)} className='flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white transition hover:border-brand-400 disabled:opacity-50 dark:border-slate-700'>
                    {busy === `${item.id}-stripe` ? <span className='text-sm text-slate-600'>Redirecting...</span> : <img className='h-5' src={assets.stripe_logo} alt='Pay with Stripe' />}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <p className='mt-8 text-xs text-slate-400'>Payments are processed securely by Razorpay and Stripe. We never see your card details.</p>
    </motion.div>
  )
}

export default BuyCredit
