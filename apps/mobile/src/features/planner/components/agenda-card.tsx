import {
  Button,
  Card,
  IconBadge,
  IconButton,
  Pill,
  Stack,
  Text,
  type IconBadgeTone,
  type IconName,
  type PillTone,
} from '@fitness/ui';
import { Pressable } from 'react-native';

export interface AgendaCardProps {
  icon: IconName;
  iconTone: IconBadgeTone;
  title: string;
  /** "Full body A · 32 min · 5 moves", "30 min". */
  meta: string;
  /** "Your plan", "Done": words and an icon, never colour alone. */
  tag?: { label: string; tone: PillTone; icon: IconName };
  /** The moves in one line, for workouts. */
  detail?: string;
  /** Opens it: the workout preview or the activity form. */
  onOpen: () => void;
  openHint: string;
  actionsLabel: string;
  onActions: () => void;
  start?: { label: string; onPress: () => void };
  testID?: string;
}

/** One thing on a day: what it is, how long, and a "…" button for edit, move and remove. */
export function AgendaCard({
  icon,
  iconTone,
  title,
  meta,
  tag,
  detail,
  onOpen,
  openHint,
  actionsLabel,
  onActions,
  start,
  testID,
}: AgendaCardProps) {
  return (
    <Card {...(testID ? { testID } : {})}>
      <Stack gap="md">
        <Stack direction="row" gap="md" align="center">
          <Stack grow>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={[title, meta, tag?.label].filter(Boolean).join(', ')}
              accessibilityHint={openHint}
              onPress={onOpen}
            >
              <Stack direction="row" gap="md" align="center">
                <IconBadge icon={icon} tone={iconTone} size="md" />
                <Stack grow gap="xxs">
                  <Text variant="bodyStrong" numberOfLines={1}>
                    {title}
                  </Text>
                  <Text variant="label" tone="tertiary">
                    {meta}
                  </Text>
                </Stack>
              </Stack>
            </Pressable>
          </Stack>
          <IconButton icon="menu" isQuiet accessibilityLabel={actionsLabel} onPress={onActions} />
        </Stack>
        {tag || detail ? (
          <Stack gap="sm">
            {detail ? (
              <Text variant="label" tone="secondary" numberOfLines={2}>
                {detail}
              </Text>
            ) : null}
            {tag ? (
              <Stack direction="row">
                <Pill tone={tag.tone} icon={tag.icon}>
                  {tag.label}
                </Pill>
              </Stack>
            ) : null}
          </Stack>
        ) : null}
        {start ? (
          <Button
            label={start.label}
            variant="secondary"
            leadingIcon="play"
            onPress={start.onPress}
          />
        ) : null}
      </Stack>
    </Card>
  );
}
