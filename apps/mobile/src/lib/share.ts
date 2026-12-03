import { Share } from 'react-native';

/** Opens the system share sheet with text (adapter: screens never call the SDK directly). */
export async function shareText(title: string, message: string): Promise<void> {
  await Share.share({ title, message });
}
