import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { AnimationEntry } from '../content/types'

const cache = new WeakMap<AnimationEntry['load'], LazyExoticComponent<ComponentType>>()

/**
 * One lazy component per animation, created once and reused, so re-rendering a
 * chapter page never re-creates (and remounts) its animations.
 */
export function lazyAnimation(entry: AnimationEntry) {
  let component = cache.get(entry.load)
  if (!component) {
    component = lazy(entry.load)
    cache.set(entry.load, component)
  }
  return component
}
