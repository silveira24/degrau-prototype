import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// A escala tipográfica do DESIGN.md (text-small, text-h3...) é de tamanho de fonte, não de cor:
// sem isto o twMerge descarta `text-small` quando aparece junto de uma cor como `text-compat-parcial`.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: ['display', 'h1', 'h2', 'h3', 'body', 'small'] }] } },
})

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
