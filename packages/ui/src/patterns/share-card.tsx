import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface ShareCardProps {
  eyebrow: string;
  title: string;
  subtitle?: string | undefined;
  facts: readonly { icon: IconName; label: string }[];
}

/** The brag card after a workout: a brand gradient with white text, sized like a story post. */
export function ShareCard({ eyebrow, title, subtitle, facts }: ShareCardProps) {
  return (
    <View
      style={styles.card}
      accessible
      accessibilityRole="image"
      accessibilityLabel={[eyebrow, title, subtitle, ...facts.map((fact) => fact.label)]
        .filter(Boolean)
        .join(', ')}
    >
      <Text variant="labelStrong" tone="onAccent">
        {eyebrow}
      </Text>
      <Text variant="display" tone="onAccent">
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodyLarge" tone="onAccent">
          {subtitle}
        </Text>
      ) : null}
      <View style={styles.facts}>
        {facts.map((fact) => (
          <View key={fact.label} style={styles.fact}>
            <Icon name={fact.icon} size="md" tone="onAccent" isFilled />
            <Text variant="callout" tone="onAccent">
              {fact.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const CARD_ASPECT = 4 / 5;

const styles = StyleSheet.create((theme) => ({
  card: {
    alignSelf: 'center',
    width: '80%',
    aspectRatio: CARD_ASPECT,
    padding: theme.space.xl,
    gap: theme.space.sm,
    borderRadius: theme.radius.card,
    backgroundImage: theme.color.gradient.brand,
    overflow: 'hidden',
  },
  facts: { marginTop: 'auto', gap: theme.space.sm },
  fact: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
}));
