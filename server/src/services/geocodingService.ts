export interface Coordinates {
  lat: number;
  lng: number;
}

interface NominatimResult {
  lat: string;
  lon: string;
}

export const geocodeAddress = async (address: string): Promise<Coordinates> => {
  // Build the URL and its query parameters
  const params = new URLSearchParams({
    q: `${address}, Lagos, Nigeria`,
    format: "jsonv2",
    limit: "1",
    countrycodes: "ng",
  });

  // Send the request to Nominatim
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params}`,
    {
      headers: {
        "User-Agent": "DeliveryManagementSystem/1.0",
      },
    },
  );

  if (!response.ok) {
    throw new Error(`Geocoding request failed: ${response.status}`);
  }

  const data: NominatimResult[] = await response.json();

  // Check whether Nominatim found the address
  if (data.length === 0) {
    throw new Error(`Address not found: ${address}`);
  }

  // Convert the returned latitude and longitude strings to numbers
  return {
    lat: Number(data[0].lat),
    lng: Number(data[0].lon),
  };
};
