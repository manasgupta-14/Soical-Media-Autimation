import MediaThumb from './MediaThumb.jsx';

/** The original photo, or a player for the original video. */
export default function MediaPreview({ media, className = 'max-h-[60dvh]' }) {
  return (
    <div className="grid place-items-center overflow-hidden rounded-xl bg-wine-950">
      {media.mediaType === 'video' ? (
        <video key={media.id} src={media.fileUrl} poster={media.thumbnailUrl || undefined} controls preload="metadata" className={`w-full ${className}`} />
      ) : media.fileUrl ? (
        <img src={media.fileUrl} alt={media.mediaName} className={`object-contain ${className}`} />
      ) : (
        <MediaThumb type={media.mediaType} />
      )}
    </div>
  );
}
