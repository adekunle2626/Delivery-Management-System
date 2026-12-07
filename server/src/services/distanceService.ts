import { Coordinates } from "./geocodingService";

interface OSRMResponse {
  code: string;
  routes: {
    distance: number;
    duration: number;
  }[];
}

export const getRouteDistance = async (
  origin: Coordinates,
  destination: Coordinates,
): Promise<number> => {
  // OSRM expects longitude first, then latitude
  const coordinates = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;

  const url = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=false`;

  // Send the request to OSRM
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Routing request failed: ${response.status}`);
  }

  // Parse the response
  const data: OSRMResponse = await response.json();

  // Check whether OSRM successfully calculated a route
  if (data.code !== "Ok" || data.routes.length === 0) {
    throw new Error(`Route calculation failed: ${data.code}`);
  }

  const distanceInMeters = data.routes[0].distance;

  const distanceInKm = distanceInMeters / 1000;

  return distanceInKm;
};
