export function normalizeIvorianPhone(raw: string): string | null {
  let d = String(raw || '').replace(/\D/g, '')
  if (d.startsWith('225')) d = d.slice(3)
  if (d.length === 9) d = '0' + d
  if (d.length !== 10) return null
  const valid = ['01', '05', '07', '21', '25', '27']
  if (!valid.some((p) => d.startsWith(p))) return null
  // refuser les numéros répétitifs
  if (/^(.)\1+$/.test(d)) return null
  return d
}

export function isStrongPassword(pw: string): boolean {
  if (!pw || pw.length < 8) return false
  if (!/[A-Z]/.test(pw)) return false
  if (!/[a-z]/.test(pw)) return false
  if (!/[0-9]/.test(pw)) return false
  return true
}

export function passwordStrength(pw: string): { score: number; label: string } {
  if (!pw) return { score: 0, label: '—' }
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[a-z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (!/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 2) return { score: 1, label: 'Faible' }
  if (score <= 4) return { score: 2, label: 'Moyen' }
  return { score: 3, label: 'Fort' }
}

export function isValidPlaceName(raw: string): boolean {
  const s = String(raw || '').trim()
  if (s.length < 4) return false
  if (/^(.)\1{2,}$/.test(s)) return false // "aaaa", "cccc"
  if (/^(test|demo|asdf|qwer|xxxx|blablu|qwerty)$/i.test(s)) return false
  return true
}

export function isValidAddress(raw: string): boolean {
  return String(raw || '').trim().length >= 5
}
