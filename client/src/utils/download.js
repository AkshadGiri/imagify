// Downloads a data URL or a remote URL as a file
export const downloadImage = async (src, filename = `imagify-${Date.now()}`) => {
  const res = await fetch(src)
  if (!res.ok) throw new Error('Could not download image')
  const blob = await res.blob()
  const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg')
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.${ext}`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'image'

export const loadScript = (src) =>
  new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true)
    const s = document.createElement('script')
    s.src = src
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.body.appendChild(s)
  })
