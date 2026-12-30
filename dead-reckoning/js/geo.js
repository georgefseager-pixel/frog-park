// Where things are. The map data measures in metres from a corner south-west of London (see tools/common.py).
export const LON0 = -0.53, LAT0 = 51.27;
export const KX = 111320 * Math.cos(51.5 * Math.PI / 180), KY = 111250;
export const toLL = (x, y) => [x / KX + LON0, y / KY + LAT0];
export const toM = (lng, lat) => [(lng - LON0) * KX, (lat - LAT0) * KY];

// A building's number is its centre, to the metre. So the number alone says where it is.
export const idToM = id => [Math.floor(id / 65536), id % 65536];
export const idToLL = id => toLL(...idToM(id));

// Map references like a street atlas: page, then square. Pages are 4 km by 5 km, squares 1 km.
export const TOP = 50, PAGES = 15;
export function mapRef(x, y) {
  const col = Math.floor(x / 1000), row = Math.floor(TOP - y / 1000);
  return { page: Math.floor(row / 5) * PAGES + Math.floor(col / 4) + 1, square: (row % 5 + 1) + 'ABCD'[col % 4] };
}
