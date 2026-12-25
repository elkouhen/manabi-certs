import { t } from './lang'

export function Retry({ message, retry }: { message: string; retry: () => void }) {
  return (
    <main className="page center">
      <p role="alert">{message}</p>
      <button className="primary" onClick={retry}>{t('Réessayer', 'Try again')}</button>
    </main>
  )
}
