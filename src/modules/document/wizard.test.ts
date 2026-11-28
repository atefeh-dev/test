import { describe, expect, it } from 'vitest'
import {
  effectiveProgress,
  isStepEnabled,
  nextStep,
  previousStep,
  progressAfter,
  startingStep,
} from './wizard'

describe('document wizard progress', () => {
  it('treats an unset progress as having reached the form', () => {
    expect(effectiveProgress(undefined)).toBe(2)
    expect(effectiveProgress(null)).toBe(2)
    expect(effectiveProgress(0)).toBe(2)
    expect(effectiveProgress(9)).toBe(5)
  })

  it('reopens a document on the step it had reached', () => {
    expect(startingStep(1)).toBe('template')
    expect(startingStep(2)).toBe('form')
    expect(startingStep(undefined)).toBe('form')
    expect(startingStep(3)).toBe('review')
    expect(startingStep(4)).toBe('preview')
    expect(startingStep(5)).toBe('document')
  })

  it('only enables steps up to the reached progress', () => {
    expect(isStepEnabled('template', 2)).toBe(true)
    expect(isStepEnabled('form', 2)).toBe(true)
    expect(isStepEnabled('review', 2)).toBe(false)
    expect(isStepEnabled('review', 3)).toBe(true)
    expect(isStepEnabled('document', 4)).toBe(false)
  })

  it('moves progress forward one step at a time and never backwards', () => {
    expect(progressAfter('template', undefined)).toBe(2)
    expect(progressAfter('form', 2)).toBe(3)
    expect(progressAfter('review', 3)).toBe(4)
    expect(progressAfter('preview', 4)).toBe(5)
    expect(progressAfter('form', 5)).toBe(5)
    expect(progressAfter('document', 5)).toBe(5)
  })

  it('walks the steps in order', () => {
    expect(nextStep('template')).toBe('form')
    expect(nextStep('document')).toBeNull()
    expect(previousStep('review')).toBe('form')
    expect(previousStep('template')).toBeNull()
  })
})
