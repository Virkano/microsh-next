import { defineConfig, presetWind3 } from 'unocss'

/** Utility names resolve to the shared tokens in @microsh/ui/theme.css. */
export default defineConfig({
  presets: [presetWind3()],
  theme: {
    colors: {
      brand: 'var(--microsh-primary)',
      surface: 'var(--microsh-surface)',
      muted: 'var(--microsh-muted)',
      ink: 'var(--microsh-ink)',
      canvas: 'var(--microsh-canvas)'
    }
  },
  shortcuts: {
    'micro-flex-center': 'flex items-center justify-center',
    'micro-page': 'mx-auto w-full max-w-[var(--microsh-page-width)]',
    'micro-panel':
      'border border-[var(--microsh-border)] rounded-[var(--microsh-card-radius)] bg-surface',
    'micro-page-gap': 'flex flex-col gap-4',
    'micro-muted': 'text-muted text-sm'
  }
})
