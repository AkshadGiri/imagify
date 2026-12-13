import axios from 'axios'
import FormData from 'form-data'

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
            const { data, headers } = await axios.post(
                'https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell',
                { inputs: prompt },
                {
                    headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`, Accept: 'image/png' },
                    responseType: 'arraybuffer',
                    timeout: 120000,
                }
            )
            return { buffer: Buffer.from(data), contentType: headers['content-type'] || 'image/png' }
        },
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
