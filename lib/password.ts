export const CHARACTER_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  special: '!@#$%^&*()_+-=[]{}|;:,.<>?',
}

export const LEGACY_HISTORY_KEY = 'passwordGenHistory'

// Angka acak 0..max-1 dari crypto.getRandomValues tanpa modulo bias (rejection sampling).
export function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > 0x100000000) {
    throw new RangeError('max harus bilangan bulat 1..2^32')
  }
  const range = 0x100000000
  const limit = range - (range % max)
  const buf = new Uint32Array(1)
  let value: number
  do {
    globalThis.crypto.getRandomValues(buf)
    value = buf[0]
  } while (value >= limit)
  return value % max
}

export function generatePasswordString(
  length: number,
  options: {
    includeUppercase: boolean
    includeLowercase: boolean
    includeNumbers: boolean
    includeSpecial: boolean
  },
): string {
  let chars = ''
  if (options.includeUppercase) chars += CHARACTER_SETS.uppercase
  if (options.includeLowercase) chars += CHARACTER_SETS.lowercase
  if (options.includeNumbers) chars += CHARACTER_SETS.numbers
  if (options.includeSpecial) chars += CHARACTER_SETS.special
  if (chars.length === 0) chars = CHARACTER_SETS.lowercase

  let password = ''
  for (let i = 0; i < length; i++) {
    password += chars.charAt(secureRandomInt(chars.length))
  }
  return password
}

// Hapus riwayat password lama yang pernah disimpan versi sebelumnya.
export function purgeLegacyHistory(storage: Pick<Storage, 'removeItem'>): void {
  storage.removeItem(LEGACY_HISTORY_KEY)
}
