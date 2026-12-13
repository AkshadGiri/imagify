import axios from 'axios'
import FormData from 'form-data'
import { InferenceClient } from '@huggingface/inference'

// Each model returns { buffer, contentType }. `available()` decides whether it shows up in the UI.
export const MODELS = {
    'pollinations-flux': {
        name: 'Flux (Pollinations)',
        description: 'High quality, free model. Great default.',
        cost: 1,
        available: () => true,
        generate: (prompt, size) => pollinations(prompt, size, 'flux'),
    },
    'pollinations-turbo': {
        name: 'Turbo (Pollinations)',
        description: 'Fastest results, slightly lower detail.',
        cost: 1,
        available: () => true,
        generate: (prompt, size) => pollinations(prompt, size, 'turbo'),
    },
    'clipdrop': {
        name: 'ClipDrop (Stability)',
        description: 'Crisp 1024px images from ClipDrop.',
        cost: 2,
        available: () => Boolean(process.env.CLIPDROP_API),
        generate: async (prompt) => {
            const form = new FormData()
            form.append('prompt', prompt)
            const { data, headers } = await axios.post('https://clipdrop-api.co/text-to-image/v1', form, {
                headers: { ...form.getHeaders(), 'x-api-key': process.env.CLIPDROP_API },
                responseType: 'arraybuffer',
                timeout: 120000,
            })
            return { buffer: Buffer.from(data), contentType: headers['content-type'] || 'image/png' }
        },
    },
    'huggingface-flux-schnell': {
        name: 'FLUX.1 schnell (Hugging Face)',
        description: 'Open-source FLUX via Hugging Face Inference.',
        cost: 1,
        available: () => Boolean(process.env.HUGGINGFACE_API_KEY),
        generate: async (prompt) => {
            // provider "auto" lets Hugging Face route to any provider that still serves the model
            const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)
            const blob = await hf.textToImage(
                { model: 'black-forest-labs/FLUX.1-schnell', inputs: prompt, provider: 'auto' },
                { outputType: 'blob' }
            )
            return { buffer: Buffer.from(await blob.arrayBuffer()), contentType: blob.type || 'image/png' }
        },
    },
    'cloudflare-flux-schnell': {
        name: 'FLUX.1 schnell (Cloudflare)',
        description: 'Fast, high quality FLUX on Cloudflare Workers AI.',
        cost: 1,
        available: cloudflareConfigured,
        generate: (prompt) => cloudflare('@cf/black-forest-labs/flux-1-schnell', { prompt, steps: 8 }),
    },
    'cloudflare-lucid-origin': {
        name: 'Lucid Origin (Cloudflare)',
        description: 'Leonardo model with strong prompt following and vivid detail.',
        cost: 1,
        available: cloudflareConfigured,
        generate: (prompt, size) => cloudflare('@cf/leonardo/lucid-origin', { prompt, steps: 25, ...(SIZES[size] || SIZES.square) }),
    },
    'cloudflare-phoenix': {
        name: 'Phoenix 1.0 (Cloudflare)',
        description: 'Leonardo model, great for text in images and clean compositions.',
        cost: 1,
        available: cloudflareConfigured,
        generate: (prompt, size) => cloudflare('@cf/leonardo/phoenix-1.0', { prompt, num_steps: 25, ...(SIZES[size] || SIZES.square) }),
    },
}

export const SIZES = {
    square: { width: 1024, height: 1024 },
    portrait: { width: 768, height: 1024 },
    landscape: { width: 1024, height: 768 },
}

async function pollinations(prompt, size, model) {
    const { width, height } = SIZES[size] || SIZES.square
    const seed = Math.floor(Math.random() * 1e9)
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`
    const { data, headers } = await axios.get(url, {
        params: { width, height, model, seed, nologo: true },
        responseType: 'arraybuffer',
        timeout: 120000,
    })
    const contentType = headers['content-type'] || 'image/jpeg'
    if (!contentType.startsWith('image/')) throw new Error('Model returned no image, try again')
    return { buffer: Buffer.from(data), contentType }
}

export const listModels = () =>
    Object.entries(MODELS).map(([id, m]) => ({
        id, name: m.name, description: m.description, cost: m.cost, available: m.available(),
    }))

function cloudflareConfigured() {
    return Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN)
}

// Workers AI: FLUX returns JSON { result: { image: base64 } }, SDXL models return raw PNG bytes
async function cloudflare(model, body) {
    const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${model}`
    const { data, headers } = await axios.post(url, body, {
        headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` },
        responseType: 'arraybuffer',
        timeout: 120000,
    })
    const type = headers['content-type'] || ''
    if (type.startsWith('image/')) return { buffer: Buffer.from(data), contentType: type }

    const json = JSON.parse(Buffer.from(data).toString('utf8'))
    if (!json.success || !json.result?.image) {
        throw new Error(json.errors?.[0]?.message || 'Cloudflare returned no image')
    }
    return { buffer: Buffer.from(json.result.image, 'base64'), contentType: 'image/jpeg' }
}
