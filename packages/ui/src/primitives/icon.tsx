import {
  Bell,
  BookOpen,
  CalendarDays,
  ChartLine,
  ChevronRight,
  CircleUser,
  Check,
  CloudCheck,
  CloudOff,
  Droplet,
  Dumbbell,
  Flag,
  Flame,
  Footprints,
  House,
  Lock,
  Medal,
  MessageCircle,
  Minus,
  Pencil,
  PersonStanding,
  Play,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Sunrise,
  Target,
  Timer,
  Trash2,
  TriangleAlert,
  Trophy,
  Utensils,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import type { AppTheme } from '../tokens';

/** The app's icon set. Add a name here to make an icon available; features never import lucide. */
const ICONS = {
  account: CircleUser,
  add: Plus,
  body: PersonStanding,
  calendar: CalendarDays,
  challenge: Flag,
  check: Check,
  close: X,
  coach: MessageCircle,
  delete: Trash2,
  drink: Droplet,
  earlyBird: Sunrise,
  eat: Utensils,
  edit: Pencil,
  forward: ChevronRight,
  goal: Target,
  library: BookOpen,
  lock: Lock,
  medal: Medal,
  move: Footprints,
  offline: CloudOff,
  play: Play,
  reminder: Bell,
  progress: ChartLine,
  remove: Minus,
  retry: RotateCcw,
  scale: Scale,
  search: Search,
  sparkles: Sparkles,
  streak: Flame,
  synced: CloudCheck,
  timer: Timer,
  today: House,
  train: Dumbbell,
  trophy: Trophy,
  warning: TriangleAlert,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
export type IconTone =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'onBrand'
  | 'brand'
  | 'move'
  | 'eat'
  | 'drink'
  | 'xp'
  | 'onXp'
  | 'success'
  | 'danger'
  | 'warning';

export interface IconProps {
  name: IconName;
  size?: keyof AppTheme['size']['icon'];
  tone?: IconTone;
  /** Give a label only when the icon carries meaning on its own; otherwise it is hidden from screen readers. */
  accessibilityLabel?: string;
}

const toneColor = (theme: AppTheme, tone: IconTone): string => {
  switch (tone) {
    case 'primary':
    case 'secondary':
    case 'tertiary':
    case 'onBrand':
      return theme.color.text[tone];
    case 'brand':
      return theme.color.brand.solid;
    case 'move':
    case 'eat':
    case 'drink':
    case 'xp':
      return theme.color.accent[tone];
    case 'onXp':
      return theme.color.accent.onXp;
    case 'success':
    case 'danger':
    case 'warning':
      return theme.color.status[tone];
  }
};

export function Icon({ name, size = 'lg', tone = 'primary', accessibilityLabel }: IconProps) {
  const { theme } = useUnistyles();
  const Glyph = ICONS[name];
  const glyph = (
    <Glyph
      size={theme.size.icon[size]}
      color={toneColor(theme, tone)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
  if (accessibilityLabel === undefined) return glyph;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      {glyph}
    </View>
  );
}
