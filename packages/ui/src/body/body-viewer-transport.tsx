import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '../components/button';
import { IconButton } from '../components/icon-button';
import { Scrubber } from '../components/scrubber';

export interface BodyViewerTransportCopy {
  play: string;
  pause: string;
  position: string;
  positionValue: string;
  /** The speed control's full name, e.g. "Speed 1×. Change speed". */
  speed: string;
  stepBack: string;
  stepForward: string;
}

export interface BodyViewerTransportProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  /** Position in the rep, 0 to 1. */
  progress: number;
  onSeek: (progress: number) => void;
  onSeekStart?: () => void;
  onSeekEnd?: () => void;
  /** The current speed as shown, e.g. "0.5×"; pressing steps to the next one. */
  speedLabel: string;
  onSpeed: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  /** One more control at the end of the row, such as the tools sheet. */
  trailing?: ReactNode;
  copy: BodyViewerTransportCopy;
}

/**
 * The full-screen viewer's playback: drag through the rep, step a frame at a time, change speed,
 * and one large play button in the thumb zone (64 dp, like the workout player).
 */
export function BodyViewerTransport({
  isPlaying,
  onTogglePlay,
  progress,
  onSeek,
  onSeekStart,
  onSeekEnd,
  speedLabel,
  onSpeed,
  onStepBack,
  onStepForward,
  trailing,
  copy,
}: BodyViewerTransportProps) {
  return (
    <View style={styles.column}>
      <Scrubber
        testID="viewer-scrubber"
        value={progress}
        onChange={onSeek}
        {...(onSeekStart ? { onScrubStart: onSeekStart } : {})}
        {...(onSeekEnd ? { onScrubEnd: onSeekEnd } : {})}
        accessibilityLabel={copy.position}
        accessibilityValueText={copy.positionValue}
      />
      <View style={styles.row}>
        <Button
          label={speedLabel}
          accessibilityLabel={copy.speed}
          variant="secondary"
          size="sm"
          onPress={onSpeed}
          testID="viewer-speed"
        />
        <IconButton icon="frameBack" accessibilityLabel={copy.stepBack} onPress={onStepBack} />
        <IconButton
          testID="viewer-toggle"
          icon={isPlaying ? 'pause' : 'play'}
          size="player"
          isPrimary
          isFilled
          accessibilityLabel={isPlaying ? copy.pause : copy.play}
          onPress={onTogglePlay}
        />
        <IconButton
          icon="frameNext"
          accessibilityLabel={copy.stepForward}
          onPress={onStepForward}
        />
        {trailing}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  column: { alignSelf: 'stretch', gap: theme.space.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
}));
