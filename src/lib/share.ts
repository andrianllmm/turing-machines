/** Machine text ⇄ URL-safe base64, so a link can carry a whole machine. */
export function encodeText(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeText(s: string): string | null {
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
  } catch {
    return null
  }
}

export function shareUrl(topic: string, text: string): string {
  const base = window.location.href.split('#')[0]
  return `${base}#/${topic}?m=${encodeText(text)}`
}

export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name.replace(/[^\w.-]+/g, '-').replace(/^-|-$/g, '') + '.tm'
  a.click()
  URL.revokeObjectURL(url)
}
