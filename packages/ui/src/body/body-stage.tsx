import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

/** Fixed heights inside cards, or `full`: the whole screen (the full-screen viewer). */
export type BodyStageSize = 'sm' | 'md' | 'lg' | 'full';

export interface BodyStageProps {
  size: BodyStageSize;
  /** The 2D body (or the 3D body's label) that is always there underneath. */
  base: ReactNode;
  /** The live 3D view, drawn over the base once it has rendered. */
  live?: ReactNode;
  isLiveShown: boolean;
  /** A note or action at the bottom centre: download size, progress, retry. */
  footer?: ReactNode;
  /** A control pinned to the top end corner, such as turning the body around. */
  action?: ReactNode;
}

/**
 * The fixed-height stage the body sits on: a rounded well in the sunken tone. The live view mounts hidden and only covers the
 * 2D body once it has drawn, so the stage never flashes empty or changes size.
 */
export function BodyStage({ size, base, live, isLiveShown, footer, action }: BodyStageProps) {
  return (
    <View style={styles.stage(size)}>
      <View style={styles.fill}>{base}</View>
      {live ? (
        <View
          testID="body-stage-live"
          style={[styles.live, isLiveShown ? null : styles.hidden]}
          pointerEvents={isLiveShown ? 'auto' : 'none'}
        >
          {live}
        </View>
      ) : null}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  // A soft rounded well, so the body sits on its own floor inside any card.
  stage: (size: BodyStageSize) =>
    size === 'full'
      ? { flex: 1, alignSelf: 'stretch', backgroundColor: theme.color.bg.canvas }
      : {
          height: theme.size.body3d[size],
          alignSelf: 'stretch',
          borderRadius: theme.radius.card,
          borderCurve: 'continuous',
          overflow: 'hidden',
          backgroundColor: theme.color.bg.sunken,
        },
  fill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The live view fills the stage edge to edge: centring would shrink a web view to zero width.
  live: { position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 },
  hidden: { opacity: 0 },
  footer: { position: 'absolute', bottom: theme.space.xs, alignSelf: 'center' },
  action: { position: 'absolute', top: theme.space.xs, end: theme.space.xs },
}));
