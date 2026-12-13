import axios from 'axios'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContext'

const Verify = () => {
    const [searchParams] = useSearchParams()
    const transactionId = searchParams.get('transactionId')
    const cancelled = searchParams.get('cancelled') === 'true'

    const { backendUrl, loadCreditsData, token } = useContext(AppContext)
    const navigate = useNavigate()
    const [status, setStatus] = useState('Verifying your payment...')
    const ran = useRef(false)

    useEffect(() => {
        if (ran.current) return
        ran.current = true

        if (cancelled || !transactionId) {
            toast.info('Payment cancelled')
            navigate('/buy', { replace: true })
            return
        }
        if (!token) {
            setStatus('Please login to finish verifying your payment.')
            return
        }

        (async () => {
            try {
                const { data } = await axios.post(backendUrl + '/api/user/verify-stripe', { transactionId }, { headers: { token } })
                if (data.success) {
                    toast.success(data.message)
                    await loadCreditsData()
                    navigate('/result', { replace: true })
                } else {
                    toast.error(data.message)
                    navigate('/buy', { replace: true })
                }
            } catch (error) {
                toast.error(error.message)
                navigate('/buy', { replace: true })
            }
        })()
    }, [token])

    return (
        <div className='flex min-h-[60vh] flex-col items-center justify-center gap-6'>
            <div className='h-16 w-16 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600 dark:border-slate-700' />
            <p className='text-slate-500'>{status}</p>
        </div>
    )
}

export default Verify
