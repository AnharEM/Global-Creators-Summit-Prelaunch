import {
  Color, IcosahedronGeometry, LineBasicMaterial, LineSegments, PerspectiveCamera,
  Scene, WebGLRenderer, WireframeGeometry,
} from 'three'

export function createAtmosphere(element) {
  let renderer
  try {
    renderer = new WebGLRenderer({alpha:true, antialias:true, powerPreference:'low-power'})
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4))
  const scene = new Scene()
  const camera = new PerspectiveCamera(39, 1, .1, 30)
  camera.position.z = 5.25
  const sphere = new IcosahedronGeometry(1.3, 1)
  const geometry = new WireframeGeometry(sphere)
  sphere.dispose()
  const material = new LineBasicMaterial({color:new Color('#27cfff'), transparent:true, opacity:.43})
  const lattice = new LineSegments(geometry, material)
  scene.add(lattice)
  element.append(renderer.domElement)
  let visible = false, frame = 0, cursorX = 0, cursorY = 0
  let canvasWidth = 0, canvasHeight = 0
  let pointerX, pointerY

  function resize() {
    const { clientWidth: width, clientHeight: height } = element
    if (!width || !height || (width === canvasWidth && height === canvasHeight)) return
    canvasWidth = width
    canvasHeight = height
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  function render(time) {
    if (!visible) return
    const bounds = element.getBoundingClientRect()
    if (pointerX !== undefined && bounds.width && bounds.height) {
      cursorX = Math.max(-1, Math.min(1, 2 * (pointerX - bounds.left) / bounds.width - 1))
      cursorY = Math.max(-1, Math.min(1, 2 * (pointerY - bounds.top) / bounds.height - 1))
    }
    pointerX = undefined
    const progress = (innerHeight - bounds.top) / (innerHeight + canvasHeight)
    lattice.rotation.x += (cursorY * .44 + progress * .45 - lattice.rotation.x) * .06
    lattice.rotation.y += (cursorX * .6 + progress * 1.6 + Math.sin(time / 3100) * .42 - lattice.rotation.y) * .055
    lattice.rotation.z = -.27 + progress * .38
    renderer.render(scene, camera)
    frame = requestAnimationFrame(render)
  }

  function pointer(event) {
    pointerX = event.clientX
    pointerY = event.clientY
  }
  const sizing = new ResizeObserver(resize)
  sizing.observe(element)
  resize()

  function setVisible(next) {
    if (visible === next) return
    visible = next
    if (next) {
      window.addEventListener('pointermove',pointer,{passive:true})
      frame = requestAnimationFrame(render)
    } else {
      window.removeEventListener('pointermove',pointer)
      cancelAnimationFrame(frame)
      pointerX = undefined
    }
  }
  return {
    setVisible,
    destroy() {
      setVisible(false)
      sizing.disconnect()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
