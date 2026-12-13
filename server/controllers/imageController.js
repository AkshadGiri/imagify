import userModel from '../models/userModel.js'
import imageModel from '../models/imageModel.js'
import { MODELS, listModels } from '../services/aiModels.js'

// Turns axios arraybuffer errors into something readable
const readError = (error) => {
  const body = error.response?.data
  if (body) {
    try {
      const parsed = JSON.parse(Buffer.from(body).toString('utf8'))
      return parsed.errors?.[0]?.message || parsed.error || parsed.message || error.message
    } catch { /* not JSON */ }
  }
  return error.message
}

export const getModels = (req, res) => res.json({ success: true, models: listModels() })

// POST /api/image/generate-image  { prompt, model, size }
export const generateImage = async (req, res) => {
  const userId = req.userId
  const prompt = (req.body.prompt || '').trim()
  const modelId = req.body.model || 'pollinations-flux'
  const model = MODELS[modelId]

  if (!prompt) return res.json({ success: false, message: 'Please enter a prompt' })
  if (prompt.length > 1000) return res.json({ success: false, message: 'Prompt is too long (max 1000 characters)' })
  if (!model || !model.available()) return res.json({ success: false, message: 'Selected model is not available' })

  // Reserve credits atomically so parallel requests can't overspend
  const user = await userModel.findOneAndUpdate(
    { _id: userId, creditBalance: { $gte: model.cost } },
    { $inc: { creditBalance: -model.cost } },
    { new: true }
  )
  if (!user) {
    const existing = await userModel.findById(userId)
    if (!existing) return res.status(401).json({ success: false, message: 'User not found. Login again' })
    return res.json({ success: false, message: 'Not enough credits', creditBalance: existing.creditBalance })
  }

  try {
    const { buffer, contentType } = await model.generate(prompt, req.body.size)
    const image = await imageModel.create({ userId, prompt, model: modelId, contentType, data: buffer })
    const resultImage = `data:${contentType};base64,${buffer.toString('base64')}`

    res.json({
      success: true,
      message: 'Image generated',
      resultImage,
      image: { _id: image._id, prompt, model: modelId, createdAt: image.createdAt },
      creditBalance: user.creditBalance,
    })
  } catch (error) {
    // Refund on failure
    const refunded = await userModel.findByIdAndUpdate(userId, { $inc: { creditBalance: model.cost } }, { new: true })
    console.log('Generation failed:', readError(error))
    res.json({ success: false, message: `Generation failed: ${readError(error)}`, creditBalance: refunded?.creditBalance })
  }
}

// GET /api/image/history?page=1&limit=12
export const getHistory = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(48, Math.max(1, parseInt(req.query.limit) || 12))
    const filter = { userId: req.userId }
    const [images, total] = await Promise.all([
      imageModel.find(filter).select('-data').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      imageModel.countDocuments(filter),
    ])
    res.json({ success: true, images, total, page, pages: Math.ceil(total / limit) })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// GET /api/image/file/:id  (token header or ?token=) -> raw image bytes
export const getImageFile = async (req, res) => {
  try {
    const image = await imageModel.findOne({ _id: req.params.id, userId: req.userId })
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' })
    res.set('Content-Type', image.contentType)
    res.set('Cache-Control', 'private, max-age=86400')
    if (req.query.download) {
      const ext = image.contentType.split('/')[1] || 'png'
      res.set('Content-Disposition', `attachment; filename="imagify-${image._id}.${ext}"`)
    }
    res.send(image.data)
  } catch (error) {
    res.status(400).json({ success: false, message: error.message })
  }
}

// DELETE /api/image/:id
export const deleteImage = async (req, res) => {
  try {
    const result = await imageModel.deleteOne({ _id: req.params.id, userId: req.userId })
    if (!result.deletedCount) return res.json({ success: false, message: 'Image not found' })
    res.json({ success: true, message: 'Image deleted' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}
