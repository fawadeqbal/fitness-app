import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { fontFamily } from '../tokens';

export interface SearchFieldProps {
  /** Read by screen readers; the placeholder is only a hint. */
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  testID?: string;
}

/** Pill search box with a leading magnifier. */
export function SearchField({ label, placeholder, value, onChangeText, testID }: SearchFieldProps) {
  const { theme } = useUnistyles();
  const [isFocused, setIsFocused] = useState(false);
  return (
    <View style={styles.box(isFocused)}>
      <Icon name="search" tone="tertiary" />
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        accessibilityLabel={label}
        {...(placeholder ? { placeholder } : {})}
        placeholderTextColor={theme.color.text.tertiary}
        selectionColor={theme.color.brand.solid}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  box: (isFocused: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    height: theme.size.touchMin,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.full,
    borderWidth: theme.size.border.hairline,
    // The prototype's lighter hairline misses the 3:1 boundary contrast (WCAG 1.4.11).
    borderColor: isFocused ? theme.color.brand.solid : theme.color.border.strong,
    backgroundColor: theme.color.bg.surface,
  }),
  input: {
    flex: 1,
    height: '100%',
    color: theme.color.text.primary,
    fontFamily: fontFamily.textRegular,
    fontSize: theme.font.text.body.fontSize,
  },
}));
