import express from 'express'
import { generateImage, getModels, getHistory, getImageFile, deleteImage } from '../controllers/imageController.js'
import authUser from '../middlewares/auth.js'

const imageRouter = express.Router()

imageRouter.get('/models', getModels)
// Express 4 doesn't catch async errors, so forward them to the error handler
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

imageRouter.post('/generate-image', authUser, wrap(generateImage))
imageRouter.get('/history', authUser, getHistory)
imageRouter.get('/file/:id', authUser, getImageFile)
imageRouter.delete('/:id', authUser, deleteImage)

export default imageRouter
