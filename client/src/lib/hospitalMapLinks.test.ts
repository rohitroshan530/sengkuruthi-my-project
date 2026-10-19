import { describe, expect, it } from "vitest";
import { hospitalDirectionsUrl, hospitalSearchUrl } from "./hospitalMapLinks";

const hospital = {
  name: "Test Hospital",
  address: "1 Anna Salai, Chennai 600002",
  maps: "https://maps.app.goo.gl/example",
};

describe("hospital map links", () => {
  it("keeps a verified map link", () => {
    expect(hospitalSearchUrl(hospital)).toBe(hospital.maps);
  });

  it("creates a searchable fallback when a map link is unverified", () => {
    const url = hospitalSearchUrl({ ...hospital, maps: "Not verified" });
    expect(url).toContain("https://www.google.com/maps/search/?api=1&query=");
    expect(decodeURIComponent(url)).toContain("Test Hospital, 1 Anna Salai, Chennai 600002");
  });

  it("creates a directions destination link", () => {
    const url = hospitalDirectionsUrl(hospital);
    expect(url).toContain("https://www.google.com/maps/dir/?api=1&destination=");
    expect(decodeURIComponent(url)).toContain("Test Hospital, 1 Anna Salai, Chennai 600002");
  });
});
