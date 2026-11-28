import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import land from '../assets/earth-land.json'

// Coastlines from the public-domain Natural Earth 1:110m land dataset.
export function createGlobeDrawer(coast, grid) {
  const projection = geoOrthographic().translate([200, 200]).scale(164).precision(.65)
  const path = geoPath(projection)
  const meridians = geoGraticule10()

  return (yaw, pitch) => {
    projection.rotate([yaw, pitch])
    coast.setAttribute('d', path(land))
    grid.setAttribute('d', path(meridians))
  }
}
