import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

/**
 * The Pulse Peak mark: a heartbeat that climbs into a summit, the XP spark at the peak, a live
 * tracer dot at "now", and the Move, Eat and Drink dots. Drawn for the violet `brandMark.field`.
 *
 * Split into parts so the launch splash can animate the spark and the tracer halo on their own
 * (transform and opacity only). Each part is its own square box inside the mark; place it with
 * `brandMarkBox`. `whole` draws everything in one view.
 */
export type BrandMarkPart = 'whole' | 'base' | 'spark' | 'halo';

/** The artwork's coordinate space (the 512 grid the logo was drawn on). */
const GRID = 512;
const LINE = 'M84 306 H156 L184 266 L218 350 L276 134 L328 306 H404';
const LINE_WIDTH = 40;
const TRACER = { x: 418, y: 306, r: 24, coreR: 9 } as const;
const HALOS = [
  { r: 38, width: 3, opacity: 0.18 },
  { r: 52, width: 2, opacity: 0.08 },
] as const;
const SPARK = { x: 306, y: 88, r: 44 } as const;
const SPARK_SMALL = { x: 352, y: 128, r: 14 } as const;
const SPARK_MICRO = { x: 262, y: 64, r: 8 } as const;
const SPARK_INNER_SCALE = 0.55;
const DOTS = { y: 408, r: 12, xs: [206, 256, 306] } as const;
const DOT_SHINE = { dx: -0.32, dy: -0.36, r: 0.28, opacity: 0.55 } as const;
const MICRO_OPACITY = 0.85;

/** Square boxes on the 512 grid: [left, top, side]. */
const BOXES: Record<Exclude<BrandMarkPart, 'whole' | 'base'>, readonly [number, number, number]> = {
  spark: [246, 20, 128],
  halo: [358, 246, 120],
};

/** Where a part sits inside a mark of `size` dp. */
export function brandMarkBox(part: BrandMarkPart, size: number) {
  const [left, top, side] = part === 'whole' || part === 'base' ? [0, 0, GRID] : BOXES[part];
  const k = size / GRID;
  return { left: left * k, top: top * k, width: side * k, height: side * k };
}

/** A four-point star; `waist` sets how pinched the sides are. */
export function sparkPath(cx: number, cy: number, r: number, waist = 0.26): string {
  const k = r * waist;
  const a = k * 0.4;
  const b = k * 1.6;
  return (
    `M${cx} ${cy - r} C${cx + a} ${cy - b} ${cx + b} ${cy - a} ${cx + r} ${cy} ` +
    `C${cx + b} ${cy + a} ${cx + a} ${cy + b} ${cx} ${cy + r} ` +
    `C${cx - a} ${cy + b} ${cx - b} ${cy + a} ${cx - r} ${cy} ` +
    `C${cx - b} ${cy - a} ${cx - a} ${cy - b} ${cx} ${cy - r}Z`
  );
}

export interface BrandMarkProps {
  /** Side of the whole mark in dp; parts are drawn at the matching scale. */
  size: number;
  part?: BrandMarkPart;
  /** Give one on the part that represents the logo; other parts are hidden from screen readers. */
  accessibilityLabel?: string;
}

export function BrandMark({ size, part = 'whole', accessibilityLabel }: BrandMarkProps) {
  const { theme } = useUnistyles();
  const c = theme.color.brandMark;
  const box = brandMarkBox(part, size);
  const [left, top, side] = part === 'whole' || part === 'base' ? [0, 0, GRID] : BOXES[part];
  const shows = (p: BrandMarkPart) => part === 'whole' || part === p;

  return (
    <View
      accessible={Boolean(accessibilityLabel)}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
      style={{ width: box.width, height: box.height }}
    >
      <Svg width={box.width} height={box.height} viewBox={`${left} ${top} ${side} ${side}`}>
        {shows('halo') ? (
          <G>
            {HALOS.map((h) => (
              <Circle
                key={h.r}
                cx={TRACER.x}
                cy={TRACER.y}
                r={h.r}
                fill="none"
                stroke={c.line}
                strokeOpacity={h.opacity}
                strokeWidth={h.width}
              />
            ))}
          </G>
        ) : null}
        {shows('base') ? (
          <G>
            <Path
              d={LINE}
              fill="none"
              stroke={c.line}
              strokeWidth={LINE_WIDTH}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle cx={TRACER.x} cy={TRACER.y} r={TRACER.r} fill={c.line} />
            <Circle cx={TRACER.x} cy={TRACER.y} r={TRACER.coreR} fill={c.tracerCore} />
            {(
              [
                [DOTS.xs[0], c.move],
                [DOTS.xs[1], c.eat],
                [DOTS.xs[2], c.drink],
              ] as const
            ).map(([x, fill]) => (
              <G key={x}>
                <Circle cx={x} cy={DOTS.y} r={DOTS.r} fill={fill} />
                <Circle
                  cx={x + DOTS.r * DOT_SHINE.dx}
                  cy={DOTS.y + DOTS.r * DOT_SHINE.dy}
                  r={DOTS.r * DOT_SHINE.r}
                  fill={c.line}
                  fillOpacity={DOT_SHINE.opacity}
                />
              </G>
            ))}
          </G>
        ) : null}
        {shows('spark') ? (
          <G>
            <Path d={sparkPath(SPARK.x, SPARK.y, SPARK.r)} fill={c.spark} />
            <Path d={sparkPath(SPARK.x, SPARK.y, SPARK.r * SPARK_INNER_SCALE)} fill={c.sparkSoft} />
            <Path d={sparkPath(SPARK_SMALL.x, SPARK_SMALL.y, SPARK_SMALL.r)} fill={c.sparkSoft} />
            <Path
              d={sparkPath(SPARK_MICRO.x, SPARK_MICRO.y, SPARK_MICRO.r)}
              fill={c.line}
              fillOpacity={MICRO_OPACITY}
            />
          </G>
        ) : null}
      </Svg>
    </View>
  );
}
