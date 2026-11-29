import { createGlobePaths } from './drawGlobe'

const paths = createGlobePaths()
self.onmessage = ({ data: [yaw, pitch] }) => self.postMessage(paths(yaw, pitch))
