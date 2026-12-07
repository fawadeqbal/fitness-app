import { Linking } from 'react-native';

/**
 * Opens an https page in the phone's browser (adapter: screens never call the SDK directly).
 * Payment pages open there, so card details never pass through the app.
 */
export async function openInBrowser(url: string): Promise<void> {
  await Linking.openURL(url);
}
