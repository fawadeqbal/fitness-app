import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import { fontFamily } from '../tokens';

export interface TextFieldProps extends Pick<
  TextInputProps,
  | 'autoComplete'
  | 'textContentType'
  | 'keyboardType'
  | 'autoCapitalize'
  | 'returnKeyType'
  | 'onSubmitEditing'
  | 'autoFocus'
  | 'maxLength'
  | 'multiline'
  | 'numberOfLines'
  | 'testID'
> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  /** Shown under the field; replaced by the error when there is one. */
  helper?: string;
  /** Plain-language error; announced and shown with an icon-free text, never colour alone. */
  error?: string | undefined;
  /** Large tabular digits, for one-time codes. */
  isCode?: boolean;
  /** Screen readers still get the label; for fields whose purpose is plain (chat). */
  isLabelHidden?: boolean;
  placeholder?: string;
}

/** Labelled text input. The label is visible (not a placeholder) and read by screen readers. */
export function TextField({
  label,
  value,
  onChangeText,
  onBlur,
  helper,
  error,
  isCode = false,
  isLabelHidden = false,
  ...inputProps
}: TextFieldProps) {
  const { theme } = useUnistyles();
  const [isFocused, setIsFocused] = useState(false);
  const hasError = error !== undefined;
  const message = hasError ? error : helper;
  return (
    <View style={styles.field}>
      {isLabelHidden ? null : (
        <Text variant="labelStrong" tone="secondary">
          {label}
        </Text>
      )}
      <TextInput
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setIsFocused(false);
          onBlur?.();
        }}
        accessibilityLabel={label}
        {...(message ? { accessibilityHint: message } : {})}
        aria-invalid={hasError}
        placeholderTextColor={theme.color.text.tertiary}
        selectionColor={theme.color.brand.solid}
        style={styles.input(hasError, isFocused, isCode, inputProps.multiline === true)}
      />
      {message ? (
        <Text
          variant="caption"
          tone={hasError ? 'danger' : 'secondary'}
          {...(hasError ? { accessibilityLiveRegion: 'polite' as const } : {})}
        >
          {hasError ? `⚠ ${message}` : message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  field: { gap: theme.space.sm - theme.space.xxs },
  input: (hasError: boolean, isFocused: boolean, isCode: boolean, isMultiline: boolean) => ({
    minHeight: theme.size.touchMin,
    paddingHorizontal: theme.space.lg,
    paddingVertical: isMultiline ? theme.space.sm + theme.space.xxs : 0,
    borderRadius: isMultiline ? theme.radius.row : theme.radius.full,
    borderWidth: hasError ? theme.size.border.thick : theme.size.border.hairline,
    borderColor: hasError
      ? theme.color.status.danger
      : isFocused
        ? theme.color.brand.solid
        : theme.color.border.subtle,
    backgroundColor: theme.color.bg.surface,
    color: theme.color.text.primary,
    fontFamily: fontFamily[isCode ? 'textBold' : 'textRegular'],
    fontSize: isCode ? theme.font.text.numericM.fontSize : theme.font.text.body.fontSize,
    letterSpacing: isCode ? theme.space.xs : 0,
  }),
}));
