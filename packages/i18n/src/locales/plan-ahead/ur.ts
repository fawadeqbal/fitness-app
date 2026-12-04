import type { TranslationShape } from '../../types';

/** Plan ahead copy (Urdu). */
export const planAheadUr: TranslationShape['planAhead'] = {
  title: 'آگے کا پلان',
  intro: 'ہر دن کے لیے گھر یا جم چنیں، پھر جانے سے پہلے ورزشیں سیکھ لیں۔',
  open: 'آج، کل اور پورے ہفتے کا پلان',
  openBody: 'گھر یا جم، اور ہر ورزش کیسے کرنی ہے',
  today: 'آج',
  tomorrow: 'کل',
  placeLabel: '{{day}}: گھر یا جم؟',
  places: { home: 'گھر', gym: 'جم' },
  meta_one: '{{name}} · {{minutes}} منٹ · {{count}} ورزش',
  meta_other: '{{name}} · {{minutes}} منٹ · {{count}} ورزشیں',
  techniqueHint: 'یہ ورزش کرنے کا طریقہ 3D جسم کے ساتھ دکھاتا ہے',
  restTitle: 'آرام کا دن',
  restBody: 'آرام بھی پلان کا حصہ ہے۔ تھوڑی سی سیر یا اسٹریچ کافی ہے۔',
  movedTitle: 'اگلے دن پر منتقل',
  movedBody: 'یہ ورزش اب کل ہوگی۔',
  fullWorkout: 'پوری ورزش دیکھیں',
  loadError: 'ہم آپ کا پلان لوڈ نہیں کر سکے۔',
  emptyTitle: 'ابھی کوئی پلان نہیں',
  emptyBody: 'چند سوالوں کے جواب دیں اور ہم آپ کا ہفتہ بنا دیں گے۔',
  emptyAction: 'میرا پلان بنائیں',
};
