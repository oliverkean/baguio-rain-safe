import type { Barangay, Coordinates } from './types'

function toRadians(value: number) {
  return (value * Math.PI) / 180
}

export function distanceKm(left: Coordinates, right: Coordinates) {
  const earthRadiusKm = 6371
  const latitudeDelta = toRadians(right[0] - left[0])
  const longitudeDelta = toRadians(right[1] - left[1])
  const leftLatitude = toRadians(left[0])
  const rightLatitude = toRadians(right[0])

  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(leftLatitude) * Math.cos(rightLatitude) * Math.sin(longitudeDelta / 2) ** 2

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
}

export function findNearestBarangay(coordinates: Coordinates, barangays: Barangay[]) {
  return barangays.reduce((nearest, candidate) => {
    const nearestDistance = distanceKm(coordinates, nearest.coordinates)
    const candidateDistance = distanceKm(coordinates, candidate.coordinates)

    return candidateDistance < nearestDistance ? candidate : nearest
  }, barangays[0])
}
