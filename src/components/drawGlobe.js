import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import land from '../assets/earth-land.json'

// Coastlines from the public-domain Natural Earth 1:110m land dataset.
export function createGlobePaths() {
  const projection = geoOrthographic().translate([200, 200]).scale(164).precision(.65)
  const path = geoPath(projection)
  const meridians = geoGraticule10()

  return (yaw, pitch) => {
    projection.rotate([yaw, pitch])
    return [path(land), path(meridians)]
  }
}
