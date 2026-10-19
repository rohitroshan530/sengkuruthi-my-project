import type { Hospital } from "@/types";

export function hospitalSearchUrl(hospital: Pick<Hospital, "name" | "address" | "maps">) {
  if (hospital.maps !== "Not verified") return hospital.maps;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hospital.name}, ${hospital.address}`)}`;
}

export function hospitalDirectionsUrl(hospital: Pick<Hospital, "name" | "address">) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${hospital.name}, ${hospital.address}`)}`;
}
