import { createContext, useCallback, useEffect, useState } from "react";
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from "react-router-dom";

export const AppContext = createContext()

const AppContextProvider = (props) => {

    const [showLogin, setShowLogin] = useState(false)
    const [token, setToken] = useState(localStorage.getItem('token') || '')
    const [user, setUser] = useState(null)
    const [credit, setCredit] = useState(0)
    const [models, setModels] = useState([])
    const [theme, setTheme] = useState(document.documentElement.classList.contains('dark') ? 'dark' : 'light')

    const backendUrl = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000').replace(/\/$/, '')
    const navigate = useNavigate()

    const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
        localStorage.setItem('theme', theme)
    }, [theme])

    const logout = useCallback(() => {
        localStorage.removeItem('token')
        setToken('')
        setUser(null)
        setCredit(0)
    }, [])

    const handleAuthError = (error) => {
        if (error.response?.status === 401) {
            logout()
            toast.error('Session expired, please login again')
            return true
        }
        return false
    }

    const loadCreditsData = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/user/credits', { headers: { token } })
            if (data.success) {
                setCredit(data.credits)
                setUser(data.user)
            }
        } catch (error) {
            if (!handleAuthError(error)) toast.error(error.message)
        }
    }

    const loadModels = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/image/models')
            if (data.success) setModels(data.models)
        } catch (error) {
            console.log(error)
        }
    }

    // Returns { resultImage, image } on success
    const generateImage = async (prompt, model, size) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/image/generate-image', { prompt, model, size }, { headers: { token } })
            if (typeof data.creditBalance === 'number') setCredit(data.creditBalance)

            if (data.success) return data
            toast.error(data.message)
            if (data.message === 'Not enough credits') navigate('/buy')
        } catch (error) {
            if (!handleAuthError(error)) toast.error(error.response?.data?.message || error.message)
        }
    }

    const imageUrl = (id, download = false) =>
        `${backendUrl}/api/image/file/${id}?token=${encodeURIComponent(token)}${download ? '&download=1' : ''}`

    useEffect(() => { loadModels() }, [])

    useEffect(() => {
        if (token) loadCreditsData()
    }, [token])

    const value = {
        token, setToken,
        user, setUser,
        showLogin, setShowLogin,
        credit, setCredit,
        models,
        theme, toggleTheme,
        loadCreditsData,
        backendUrl,
        generateImage,
        imageUrl,
        handleAuthError,
        logout,
    }

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider
