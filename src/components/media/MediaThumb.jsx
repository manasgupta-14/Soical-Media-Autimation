import { Image, Images, Play, Video } from 'lucide-react';
import { useState } from 'react';

/** A preview image with a sensible stand-in when there is none. */
export default function MediaThumb({ src, type, carousel, className = 'size-12 rounded-lg', badge = false, fit = 'cover' }) {
  const [failed, setFailed] = useState(null);
  const Fallback = carousel ? Images : type === 'video' ? Video : Image;
  return (
    <span className={`relative block shrink-0 overflow-hidden bg-wine-50 ${className}`}>
      {src && failed !== src ? (
        <img src={src} alt="" loading="lazy" onError={() => setFailed(src)} className={`size-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} />
      ) : (
        <span className="grid size-full place-items-center text-wine-300"><Fallback size={22} aria-hidden /></span>
      )}
      {badge && type === 'video' && (
        <span className="absolute inset-0 grid place-items-center"><span className="grid size-10 place-items-center rounded-full bg-wine-950/60 text-white"><Play size={18} fill="currentColor" aria-hidden /></span></span>
      )}
    </span>
  );
}
