import type { Chapter } from './types'
import { meta as introMeta } from './chapters/intro/meta'
import { explanations as introExplanations } from './chapters/intro/explanations'
import { animations as introAnimations } from './chapters/intro/animations'
import { problems as introProblems } from './chapters/intro/problems'
import { flashcards as introFlashcards } from './chapters/intro/flashcards'
import { meta as ch01Meta } from './chapters/ch01/meta'
import { explanations as ch01Explanations } from './chapters/ch01/explanations'
import { animations as ch01Animations } from './chapters/ch01/animations'
import { problems as ch01Problems } from './chapters/ch01/problems'
import { flashcards as ch01Flashcards } from './chapters/ch01/flashcards'
import { meta as ch02Meta } from './chapters/ch02/meta'
import { explanations as ch02Explanations } from './chapters/ch02/explanations'
import { animations as ch02Animations } from './chapters/ch02/animations'
import { problems as ch02Problems } from './chapters/ch02/problems'
import { flashcards as ch02Flashcards } from './chapters/ch02/flashcards'
import { meta as ch03Meta } from './chapters/ch03/meta'
import { explanations as ch03Explanations } from './chapters/ch03/explanations'
import { animations as ch03Animations } from './chapters/ch03/animations'
import { problems as ch03Problems } from './chapters/ch03/problems'
import { flashcards as ch03Flashcards } from './chapters/ch03/flashcards'
import { meta as ch04Meta } from './chapters/ch04/meta'
import { explanations as ch04Explanations } from './chapters/ch04/explanations'
import { animations as ch04Animations } from './chapters/ch04/animations'
import { problems as ch04Problems } from './chapters/ch04/problems'
import { flashcards as ch04Flashcards } from './chapters/ch04/flashcards'
import { meta as ch05Meta } from './chapters/ch05/meta'
import { explanations as ch05Explanations } from './chapters/ch05/explanations'
import { animations as ch05Animations } from './chapters/ch05/animations'
import { problems as ch05Problems } from './chapters/ch05/problems'
import { flashcards as ch05Flashcards } from './chapters/ch05/flashcards'
import { meta as ch06Meta } from './chapters/ch06/meta'
import { explanations as ch06Explanations } from './chapters/ch06/explanations'
import { animations as ch06Animations } from './chapters/ch06/animations'
import { problems as ch06Problems } from './chapters/ch06/problems'
import { flashcards as ch06Flashcards } from './chapters/ch06/flashcards'
import { meta as ch07Meta } from './chapters/ch07/meta'
import { explanations as ch07Explanations } from './chapters/ch07/explanations'
import { animations as ch07Animations } from './chapters/ch07/animations'
import { problems as ch07Problems } from './chapters/ch07/problems'
import { flashcards as ch07Flashcards } from './chapters/ch07/flashcards'
import { meta as ch08Meta } from './chapters/ch08/meta'
import { explanations as ch08Explanations } from './chapters/ch08/explanations'
import { animations as ch08Animations } from './chapters/ch08/animations'
import { problems as ch08Problems } from './chapters/ch08/problems'
import { flashcards as ch08Flashcards } from './chapters/ch08/flashcards'
import { meta as ch09Meta } from './chapters/ch09/meta'
import { explanations as ch09Explanations } from './chapters/ch09/explanations'
import { animations as ch09Animations } from './chapters/ch09/animations'
import { problems as ch09Problems } from './chapters/ch09/problems'
import { flashcards as ch09Flashcards } from './chapters/ch09/flashcards'
import { meta as ch10Meta } from './chapters/ch10/meta'
import { explanations as ch10Explanations } from './chapters/ch10/explanations'
import { animations as ch10Animations } from './chapters/ch10/animations'
import { problems as ch10Problems } from './chapters/ch10/problems'
import { flashcards as ch10Flashcards } from './chapters/ch10/flashcards'
import { meta as ch11Meta } from './chapters/ch11/meta'
import { explanations as ch11Explanations } from './chapters/ch11/explanations'
import { animations as ch11Animations } from './chapters/ch11/animations'
import { problems as ch11Problems } from './chapters/ch11/problems'
import { flashcards as ch11Flashcards } from './chapters/ch11/flashcards'

/**
 * Every chapter, in book order. This file is complete: adding content never
 * requires editing it. Features read content through api.ts (#43), not here.
 */
export const chapters: Chapter[] = [
  {
    ...introMeta,
    explanations: introExplanations,
    animations: introAnimations,
    problems: introProblems,
    flashcards: introFlashcards,
  },
  {
    ...ch01Meta,
    explanations: ch01Explanations,
    animations: ch01Animations,
    problems: ch01Problems,
    flashcards: ch01Flashcards,
  },
  {
    ...ch02Meta,
    explanations: ch02Explanations,
    animations: ch02Animations,
    problems: ch02Problems,
    flashcards: ch02Flashcards,
  },
  {
    ...ch03Meta,
    explanations: ch03Explanations,
    animations: ch03Animations,
    problems: ch03Problems,
    flashcards: ch03Flashcards,
  },
  {
    ...ch04Meta,
    explanations: ch04Explanations,
    animations: ch04Animations,
    problems: ch04Problems,
    flashcards: ch04Flashcards,
  },
  {
    ...ch05Meta,
    explanations: ch05Explanations,
    animations: ch05Animations,
    problems: ch05Problems,
    flashcards: ch05Flashcards,
  },
  {
    ...ch06Meta,
    explanations: ch06Explanations,
    animations: ch06Animations,
    problems: ch06Problems,
    flashcards: ch06Flashcards,
  },
  {
    ...ch07Meta,
    explanations: ch07Explanations,
    animations: ch07Animations,
    problems: ch07Problems,
    flashcards: ch07Flashcards,
  },
  {
    ...ch08Meta,
    explanations: ch08Explanations,
    animations: ch08Animations,
    problems: ch08Problems,
    flashcards: ch08Flashcards,
  },
  {
    ...ch09Meta,
    explanations: ch09Explanations,
    animations: ch09Animations,
    problems: ch09Problems,
    flashcards: ch09Flashcards,
  },
  {
    ...ch10Meta,
    explanations: ch10Explanations,
    animations: ch10Animations,
    problems: ch10Problems,
    flashcards: ch10Flashcards,
  },
  {
    ...ch11Meta,
    explanations: ch11Explanations,
    animations: ch11Animations,
    problems: ch11Problems,
    flashcards: ch11Flashcards,
  },
]
