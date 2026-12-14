import howToThumbnail from './assets/howto-thumbnail.png'
import type { StartHereAction, StartHereVideo } from './types'

// Static content: defined once, in the order Figma draws it, and never made reactive.
export const START_HERE_ACTIONS: readonly StartHereAction[] = Object.freeze([
  { id: 'templates', icon: 'stack' },
  { id: 'document', icon: 'file-plus' },
  { id: 'individual', icon: 'user-plus' },
  { id: 'organization', icon: 'building-office' },
  { id: 'invoice', icon: 'receipt' },
])

export const START_HERE_VIDEOS: readonly StartHereVideo[] = Object.freeze([
  { id: 'new_document', image: howToThumbnail },
  { id: 'document', image: howToThumbnail },
])
