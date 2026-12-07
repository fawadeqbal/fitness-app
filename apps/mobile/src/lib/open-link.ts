import { Linking } from 'react-native';

import { reportError } from './report-error';

/** Opens a web page in the browser (adapter, so screens never touch Linking). */
export function openLink(url: string): void {
  Linking.openURL(url).catch(reportError);
}
