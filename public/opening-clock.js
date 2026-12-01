if (matchMedia('(max-width:767px) and (prefers-reduced-motion:no-preference)').matches && typeof CSSAnimation !== 'undefined') {
  const curtain = document.querySelector('.opening-sequence')
  for (const animation of curtain?.getAnimations?.({subtree: true}) ?? []) {
    if (animation instanceof CSSAnimation) animation.startTime = 0
  }
}
