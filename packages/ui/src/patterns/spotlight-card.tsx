import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { SpotlightScene, type SpotlightSceneName } from '../illustrations/spotlight-scene';
import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface SpotlightCardProps {
  eyebrow?: string;
  /** Optional icon before the eyebrow, e.g. a moon on a rest day. */
  eyebrowIcon?: IconName;
  title: string;
  meta?: string;
  body?: string;
  /** Picture on the end side, such as the muscles today's workout trains. */
  art?: ReactNode;
  /** A drawn backdrop behind everything: a night scene on rest days, sparkles when done. */
  scene?: SpotlightSceneName;
  /** Actions under the text. Use `SpotlightButton`s or a full-width Button. */
  children?: ReactNode;
  testID?: string;
}

/** The deep violet card that holds Today's one main action. White text in both themes. */
export function SpotlightCard({
  eyebrow,
  eyebrowIcon,
  title,
  meta,
  body,
  art,
  scene,
  children,
  testID,
}: SpotlightCardProps) {
  return (
    <View style={styles.card} testID={testID}>
      {scene ? <SpotlightScene name={scene} /> : null}
      <View style={styles.top}>
        <View style={styles.text}>
          {eyebrow ? (
            <View style={styles.eyebrow}>
              {eyebrowIcon ? <Icon name={eyebrowIcon} size="sm" tone="onAccent" /> : null}
              <Text variant="captionStrong" tone="onAccent">
                {eyebrow.toLocaleUpperCase()}
              </Text>
            </View>
          ) : null}
          <Text variant="headline" tone="onAccent" accessibilityRole="header">
            {title}
          </Text>
          {meta ? (
            <Text variant="callout" tone="onAccent">
              {meta}
            </Text>
          ) : null}
          {body ? (
            <Text variant="callout" tone="onAccent">
              {body}
            </Text>
          ) : null}
        </View>
        {art ? <View style={styles.art}>{art}</View> : null}
      </View>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    gap: theme.space.lg,
    padding: theme.space.lg + theme.space.xxs,
    borderRadius: theme.radius.card,
    borderCurve: 'continuous',
    backgroundColor: theme.color.spotlight.solid,
    backgroundImage: theme.color.spotlight.gradient,
    boxShadow: theme.color.glow.brand,
    overflow: 'hidden',
  },
  top: { flexDirection: 'row', gap: theme.space.md },
  text: { flex: 1, gap: theme.space.xs },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  art: { justifyContent: 'center' },
  // A column, so a single child (a stack of buttons) takes the card's width instead of its own.
  actions: { gap: theme.space.sm },
}));
