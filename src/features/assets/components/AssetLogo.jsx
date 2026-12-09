import { useState } from 'react';

const sizes = {
  sm: 'h-8 w-8 text-[10px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-16 w-16 text-lg',
};

// A API devolve um "BRAPI.svg" genérico quando não há logo; tratamos como ausente.
const isPlaceholder = (src) => !src || /\/BRAPI\.svg$/i.test(src);

export default function AssetLogo({ asset, size = 'md' }) {
  const [failed, setFailed] = useState(false);
  const showImage = !failed && !isPlaceholder(asset.logoUrl);

  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg ${sizes[size]} ${showImage ? 'border border-line bg-white p-1.5' : 'bg-soft font-bold text-brand-text'}`}>
      {showImage ? (
        <img src={asset.logoUrl} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-contain" />
      ) : (
        <span aria-hidden="true">{(asset.ticker ?? '?').slice(0, 2)}</span>
      )}
    </span>
  );
}
