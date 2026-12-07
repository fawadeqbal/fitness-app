import type { TranslationShape } from '../../types';

/** Steps, sleep and weight read from Health Connect (Urdu). */
export const healthUr: TranslationShape['health'] = {
  title: 'ہیلتھ کنیکٹ سے',
  consentTitle: 'اپنے قدم، نیند اور وزن یہاں لائیں',
  consentBody: 'ہیلتھ کنیکٹ سے، جس میں سام سنگ ہیلتھ، فٹ بٹ اور دیگر ایپس بھی شامل ہیں۔',
  privacy:
    'ہم صرف یہ تین چیزیں پڑھتے ہیں۔ یہ اسی فون پر رہتی ہیں: نہ اپ لوڈ ہوتی ہیں، نہ شیئر، نہ اشتہارات کے لیے استعمال۔ آپ ہیلتھ کنیکٹ میں کسی بھی وقت روک سکتے ہیں۔',
  connect: 'ہیلتھ کنیکٹ جوڑیں',
  nothingShared: 'کچھ شیئر نہیں ہوا۔ آپ جب چاہیں ہیلتھ کنیکٹ میں چن سکتے ہیں کہ کیا شیئر کرنا ہے۔',
  connectError: 'ہیلتھ کنیکٹ نہیں کھل سکا۔ براہ کرم دوبارہ کوشش کریں۔',
  openSettings: 'ہیلتھ کنیکٹ کھولیں',
  manage: 'ہیلتھ کنیکٹ میں ترتیب دیں',
  updateTitle: 'ہیلتھ کنیکٹ کو اپ ڈیٹ کی ضرورت ہے',
  updateBody: 'اپنے قدم، نیند اور وزن یہاں دیکھنے کے لیے اسے پلے اسٹور سے اپ ڈیٹ کریں۔',
  loadError: 'ابھی ہیلتھ کنیکٹ سے پڑھا نہیں جا سکا۔',
  emptyBody: 'آج ابھی کچھ نہیں۔ آپ کی گھڑی یا فون کا ڈیٹا سنک ہونے پر یہاں نظر آئے گا۔',
  noData: 'ابھی کوئی ڈیٹا نہیں',
  notShared: 'شیئر نہیں کیا',
  metrics: {
    steps: 'آج کے قدم',
    sleep: 'گزشتہ رات کی نیند',
    weight: 'تازہ ترین وزن',
  },
  sleepValue: '{{hours}} گھنٹے {{minutes}} منٹ',
  kg: '{{value}} کلو',
  rowA11y: '{{name}}: {{value}}',
};
