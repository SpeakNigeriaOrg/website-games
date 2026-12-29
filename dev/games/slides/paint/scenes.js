// The places where things are, before they are painted. Stretched to the shape of the screen, so nothing round is drawn here.
const f = (d, c) => `<path d="${d}" fill="${c}"/>`, s = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`;
const inside = (wall, line, floor, deep) => f('M0 0H100V68H0Z', wall) + f('M0 68H100V100H0Z', floor) + s(line, 'rgba(255,255,255,.35)', 3) + f('M0 66H100V69H0Z', '#8a5633') + s(deep, 'rgba(70,40,20,.22)', 2);
const boards = 'M0 78H100M0 89H100M12 69L4 100M34 69L28 100M56 69L56 100M78 69L84 100', tiles = 'M0 12H100M0 24H100M0 36H100M0 48H100M0 60H100M10 0V66M20 0V66M30 0V66M40 0V66M50 0V66M60 0V66M70 0V66M80 0V66M90 0V66';
const outside = (sky, far, ground, near) => f('M0 0H100V100H0Z', sky) + f('M0 46Q14 34 30 42T62 36T100 44V70H0Z', far) + f('M0 56Q30 48 58 55T100 52V100H0Z', ground) + f('M0 86Q26 78 52 86T100 82V100H0Z', near);
export const PLACES = {
  room: inside('#f7d9a8', 'M14 0V66M28 0V66M42 0V66M56 0V66M70 0V66M84 0V66', '#c98f5e', boards) + f('M22 80H80L88 96H12Z', '#c9572e') + s('M25 83H77M17 93H83', '#f7c21c', 4),
  kitchen: inside('#cfe9dc', tiles, '#d9b48a', boards), bath: inside('#bfe3f0', tiles, '#8fb9cf', 'M0 78H100M0 89H100M14 69V100M28 69V100M42 69V100M56 69V100M70 69V100M84 69V100'),
  school: inside('#dfe6c0', 'M0 50H100', '#c98f5e', boards), yard: outside('#bfe6f5', '#8cc98a', '#dcb877', '#cda563'),
  farm: outside('#bfe6f5', '#7dbb78', '#9bcf7c', '#7fb95f') + s('M0 62H100M0 68H100M8 58V73M24 58V73M40 58V73M56 58V73M72 58V73M88 58V73', '#a3713a', 5), forest: outside('#a8dbc4', '#3f8f5c', '#6db56b', '#4c9a55') + f('M4 0H9L10 60H3ZM30 0H34L35 52H29ZM68 0H73L74 54H67ZM92 0H97L98 62H91Z', '#7a4a2a') + f('M0 0H100V12Q88 22 76 13T50 15T24 13T0 16Z', '#2f7a4b'),
  water: f('M0 0H100V40H0Z', '#bfe6f5') + f('M0 34Q26 26 52 33T100 30V50H0Z', '#8cc98a') + f('M0 44H100V100H0Z', '#5bb5e0') + s('M4 58q6-4 12 0t12 0M50 54q6-4 12 0t12 0M20 74q6-4 12 0t12 0M66 78q6-4 12 0t12 0M6 90q6-4 12 0t12 0', '#cdeefb', 4), sky: f('M0 0H100V100H0Z', '#9fd8f2') + f('M0 84Q26 74 52 84T100 78V100H0Z', '#8cc98a'), night: f('M0 0H100V100H0Z', '#1c2a5c') + f('M0 74Q26 64 52 74T100 68V100H0Z', '#24513f'),
  market: outside('#fdeccb', '#e3b57a', '#e9cf9c', '#d9b877') + f('M0 0H100V10H0Z', '#e4412e') + f('M10 0H20V10H10ZM30 0H40V10H30ZM50 0H60V10H50ZM70 0H80V10H70ZM90 0H100V10H90Z', '#fff6e0') + f('M0 60H100V68H0Z', '#a3713a'),
  paper: f('M0 0H100V100H0Z', '#f6e3ba') + f('M0 80Q30 76 60 80T100 78V100H0Z', '#dcb877'),
  hills: f('M0 50Q22 17 48 42T100 30V104H0Z', '#5f9e5e') + f('M0 73Q30 53 60 70T100 62V104H0Z', '#7dbb68'),
  wash: f('M0 0H100V100H0Z', '#f6e3ba'),
};
