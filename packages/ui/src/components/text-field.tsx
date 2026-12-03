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
  ...inputProps
}: TextFieldProps) {
  const { theme } = useUnistyles();
  const hasError = error !== undefined;
  const message = hasError ? error : helper;
  return (
    <View style={styles.field}>
      <Text variant="label">{label}</Text>
      <TextInput
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        {...(onBlur ? { onBlur } : {})}
        accessibilityLabel={label}
        {...(message ? { accessibilityHint: message } : {})}
        aria-invalid={hasError}
        placeholderTextColor={theme.color.text.tertiary}
        selectionColor={theme.color.brand.solid}
        style={styles.input(hasError, isCode)}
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
  field: { gap: theme.space.xs },
  input: (hasError: boolean, isCode: boolean) => ({
    minHeight: theme.size.touchMin + theme.space.sm,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.md,
    borderWidth: hasError ? theme.size.border.thick : theme.size.border.hairline,
    borderColor: hasError ? theme.color.status.danger : theme.color.border.strong,
    backgroundColor: theme.color.bg.surface,
    color: theme.color.text.primary,
    fontFamily: fontFamily[isCode ? 'textBold' : 'textRegular'],
    fontSize: isCode ? theme.font.text.numericM.fontSize : theme.font.text.body.fontSize,
    letterSpacing: isCode ? theme.space.xs : 0,
  }),
}));
