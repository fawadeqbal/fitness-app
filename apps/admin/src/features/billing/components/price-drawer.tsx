import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { Button, Drawer, useToast } from '@/ui';

import { useAddPrice } from '../hooks/use-plans';
import { fromPriceForm } from '../schemas';
import styles from './billing.module.css';
import { PriceForm } from './price-form';

const FORM_ID = 'price-form';

export function PriceDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const add = useAddPrice();
  return (
    <Drawer
      isOpen={isOpen}
      title={t('plans.addPrice')}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" form={FORM_ID} variant="primary" disabled={add.isPending}>
            {t('common.save')}
          </Button>
        </>
      }
    >
      {add.error ? (
        <p role="alert" className={styles.error}>
          {t(asMessageKey(add.error.messageKey))}
        </p>
      ) : null}
      <PriceForm
        formId={FORM_ID}
        onSubmit={(values) =>
          add.mutate(fromPriceForm(values), {
            onSuccess: () => {
              toast({ message: t('plans.priceAddedToast') });
              onClose();
            },
          })
        }
      />
    </Drawer>
  );
}
