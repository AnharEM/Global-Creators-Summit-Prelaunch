export function createHeadingPlayback(animation) {
  let ready = true

  return {
    rearm() {
      ready = true
    },
    enter({isActive}) {
      if (!isActive || !ready) return
      ready = false
      if (!animation.isActive()) animation.restart()
    },
    leave() {
      // A deep link or fast scroll can skip the entire reveal range.
      if (!animation.isActive() && animation.totalProgress() === 0) {
        animation.totalProgress(1)
      }
    },
  }
}
