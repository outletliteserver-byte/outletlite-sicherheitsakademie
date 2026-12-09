import { useLang } from '../i18n';

export function Bilingual({
  de,
  ar,
  as: Tag = 'div',
  className = '',
  deClass = '',
  arClass = '',
}: {
  de: string;
  ar: string;
  as?: 'div' | 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'label';
  className?: string;
  deClass?: string;
  arClass?: string;
}) {
  const { mode } = useLang();
  if (mode === 'ar') {
    return (
      <Tag className={className} dir="rtl" lang="ar">
        <span className={arClass}>{ar}</span>
      </Tag>
    );
  }
  if (mode === 'de') {
    return (
      <Tag className={className} lang="de">
        <span className={deClass}>{de}</span>
      </Tag>
    );
  }
  // both
  return (
    <Tag className={`bilingual ${className}`.trim()}>
      <span className={`bi-de ${deClass}`.trim()} lang="de">{de}</span>
      <span className={`bi-ar ${arClass}`.trim()} lang="ar" dir="rtl">{ar}</span>
    </Tag>
  );
}

export function BilingualText({ de, ar, className = '' }: { de: string; ar: string; className?: string }) {
  const { mode } = useLang();
  if (mode === 'ar') return <span className={className} dir="rtl" lang="ar">{ar}</span>;
  if (mode === 'de') return <span className={className} lang="de">{de}</span>;
  return (
    <span className={`bilingual-inline ${className}`.trim()}>
      <span className="bi-de" lang="de">{de}</span>
      <span className="bi-ar" lang="ar" dir="rtl">{ar}</span>
    </span>
  );
}
