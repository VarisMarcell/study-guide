import type { ButtonHTMLAttributes } from 'react'
import './Button.css'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "primary" for the main action on a screen, "secondary" for the rest. */
  variant?: 'primary' | 'secondary'
  /**
   * "default" is 44×44 px, for main actions (flip card, submit answer,
   * next/previous). "compact" is 32 px, for dense rows such as filter chips.
   * Both meet WCAG 2.2 target size (24×24 px minimum).
   */
  size?: 'default' | 'compact'
}

/**
 * The shared button (story #26). Use it for every button in the app so tap
 * targets stay big enough on a phone. It defaults to type="button" so it never
 * submits a form by accident; pass type="submit" when you mean it.
 */
export default function Button({
  variant = 'secondary',
  size = 'default',
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  const classes = ['btn', `btn--${variant}`, size === 'compact' && 'btn--compact', className]
    .filter(Boolean)
    .join(' ')
  return <button type={type} className={classes} {...rest} />
}
