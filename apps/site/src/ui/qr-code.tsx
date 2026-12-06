import QRCode from 'qrcode';

import styles from './qr-code.module.css';

const QUIET_ZONE = 4;

/**
 * Server components only: import from '@/ui/qr-code' (not the ui index) so the encoder never
 * enters a client bundle.
 *
 * A QR code drawn at build time as one SVG path (server component: the encoder never ships
 * to the browser). Dark modules on a light tile in both themes, so every camera reads it.
 */
export function QrCode({ value, label }: { value: string; label: string }) {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: 'M' });
  const size = modules.size;
  let path = '';
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (modules.get(y, x)) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  const box = size + QUIET_ZONE * 2;
  return (
    <svg
      className={styles.qr}
      viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${box} ${box}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect x={-QUIET_ZONE} y={-QUIET_ZONE} width={box} height={box} className={styles.qrTile} />
      <path d={path} className={styles.qrModules} />
    </svg>
  );
}
