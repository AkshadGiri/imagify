import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const Logo = () => (
  <Link to='/' className='flex items-center gap-2'>
    <img className='h-9 w-9' src={assets.logo_icon} alt='' />
    <span className='text-2xl font-bold tracking-tight'>imagify</span>
  </Link>
)

export default Logo
