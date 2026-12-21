// [longitude, latitude] for cities used in the sample data.
export const cityCoords: Record<string, [number, number]> = {
  Rochester: [-92.47, 44.02], London: [-0.13, 51.51], "Addis Ababa": [38.75, 9.03],
  "Washington, DC": [-77.04, 38.91], Rome: [12.5, 41.9], Toronto: [-79.38, 43.65],
  Berlin: [13.4, 52.52], Adama: [39.27, 8.54], Melbourne: [144.96, -37.81],
  Nairobi: [36.82, -1.29], Stockholm: [18.07, 59.33], Dubai: [55.27, 25.2],
  Minneapolis: [-93.27, 44.98], Seattle: [-122.33, 47.61], Boston: [-71.06, 42.36],
  Oslo: [10.75, 59.91], Amsterdam: [4.9, 52.37], Paris: [2.35, 48.86],
  Johannesburg: [28.05, -26.2], Beijing: [116.4, 39.9], Tokyo: [139.69, 35.69],
  Ottawa: [-75.7, 45.42], Sydney: [151.21, -33.87], Riyadh: [46.72, 24.71],
  Kampala: [32.58, 0.35], Bishoftu: [38.98, 8.75], Hawassa: [38.48, 7.06],
  "Bahir Dar": [37.39, 11.59], Jimma: [36.83, 7.67], Mekelle: [39.47, 13.5],
  Atlanta: [-84.39, 33.75], Denver: [-104.99, 39.74], Vienna: [16.37, 48.21],
  Zurich: [8.54, 47.38], Singapore: [103.82, 1.35], Mumbai: [72.88, 19.08],
};

export const HOME_COUNTRY = "Ethiopia";
export const HOME_COORDS = cityCoords["Addis Ababa"];

// Groups people by country. A country is drawn at the average position of its members' cities,
// so it always sits where its alumni actually are. Ethiopia is anchored on Addis Ababa.
export function countryPoints<T extends { city: string; country: string }>(people: T[]) {
  const m = new Map<string, { country: string; people: T[]; coords: [number, number] }>();
  const sums = new Map<string, { lon: number; lat: number; n: number }>();
  for (const p of people) {
    const c = cityCoords[p.city];
    if (!c) continue;
    const g = m.get(p.country) ?? { country: p.country, people: [], coords: c };
    g.people.push(p);
    m.set(p.country, g);
    const t = sums.get(p.country) ?? { lon: 0, lat: 0, n: 0 };
    t.lon += c[0]; t.lat += c[1]; t.n += 1;
    sums.set(p.country, t);
  }
  for (const [k, g] of m) {
    const t = sums.get(k)!;
    g.coords = k === HOME_COUNTRY ? HOME_COORDS : [t.lon / t.n, t.lat / t.n];
  }
  return [...m.values()].sort((a, b) => b.people.length - a.people.length);
}
