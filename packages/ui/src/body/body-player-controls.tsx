import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { IconButton } from '../components/icon-button';
import { Scrubber } from '../components/scrubber';
import { Segmented, type SegmentedOption } from '../components/segmented';

export interface BodyPlayerControlsCopy {
  play: string;
  pause: string;
  /** What the scrubber moves through, e.g. "Position in the rep". */
  position: string;
  /** The position in words, e.g. "40 percent". */
  positionValue: string;
  /** Names the speed choice, e.g. "Speed". */
  speed: string;
  /** Names the camera choice, e.g. "View from". */
  view: string;
}

export interface BodyPlayerControlsProps<S extends string, V extends string> {
  isPlaying: boolean;
  onTogglePlay: () => void;
  /** Position in the rep, 0 to 1. */
  progress: number;
  onSeek: (progress: number) => void;
  onSeekStart?: () => void;
  onSeekEnd?: () => void;
  speed: S;
  speeds: readonly SegmentedOption<S>[];
  onSpeed: (speed: S) => void;
  view: V;
  views: readonly SegmentedOption<V>[];
  onView: (view: V) => void;
  copy: BodyPlayerControlsCopy;
}

/**
 * Controls under the 3D body, like a video player: play or pause, drag through the rep,
 * slow it down, and pick the angle. Every control has a label and a 48 dp target.
 */
export function BodyPlayerControls<S extends string, V extends string>({
  isPlaying,
  onTogglePlay,
  progress,
  onSeek,
  onSeekStart,
  onSeekEnd,
  speed,
  speeds,
  onSpeed,
  view,
  views,
  onView,
  copy,
}: BodyPlayerControlsProps<S, V>) {
  return (
    <View style={styles.column}>
      <View style={styles.row}>
        <IconButton
          testID="body-player-toggle"
          icon={isPlaying ? 'pause' : 'play'}
          isFilled
          accessibilityLabel={isPlaying ? copy.pause : copy.play}
          onPress={onTogglePlay}
        />
        <Scrubber
          testID="body-player-scrubber"
          value={progress}
          onChange={onSeek}
          {...(onSeekStart ? { onScrubStart: onSeekStart } : {})}
          {...(onSeekEnd ? { onScrubEnd: onSeekEnd } : {})}
          accessibilityLabel={copy.position}
          accessibilityValueText={copy.positionValue}
        />
        <Segmented label={copy.speed} options={speeds} value={speed} onChange={onSpeed} isCompact />
      </View>
      <Segmented label={copy.view} options={views} value={view} onChange={onView} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  column: { alignSelf: 'stretch', gap: theme.space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.space.md },
}));
