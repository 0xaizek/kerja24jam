// Tokoh tetap (branding). Maskot WAJIB ada di setiap video dan selalu menjadi sudut pandang penonton yang masih keliru.
import { Stickman } from './stickman.js';
export const BIRU_MASKOT = 0x4fb0e6, NILA_MASKOT = 0x1b2f86;
export const maskot = (o = {}) => new Stickman({ kulit: 0xf3e0c4, tebal: 1.18, panjang: true, mataBesar: true, baju: BIRU_MASKOT, celana: 0x3a4152, rambut: 0x1c1616, gaya: 'sisir', turtle: true, lambang: NILA_MASKOT, kacamata: 'tebal', alisTebal: true, ...o });
