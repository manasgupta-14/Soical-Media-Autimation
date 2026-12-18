import { Heart, MessageCircle, Send, Bookmark, ThumbsUp, MessageSquare, Share2, Globe, Image as ImageIcon, Youtube } from 'lucide-react';

const Media = ({ url, isVideo, ratio = 'aspect-[4/5]', fit = 'object-cover' }) => (
  <div className={`${ratio} w-full overflow-hidden bg-primary/5`}>
    {!url ? <div className="flex h-full items-center justify-center text-muted"><ImageIcon size={32} /></div>
      : isVideo ? <video src={url} muted loop autoPlay playsInline className={`h-full w-full ${fit}`} />
      : <img src={url} alt="" className={`h-full w-full ${fit}`} />}
  </div>
);
const Avatar = () => <div className="grad h-8 w-8 shrink-0 rounded-full" />;
const Tags = ({ tags }) => tags.map((t) => <span key={t} className="mr-1 text-primary">#{t}</span>);

export default function Preview({ platform, url, isVideo, caption, tags, ytTitle, privacy, tagged = [], collabs = [], activeTag, onPlace }) {
  const place = (e) => {
    if (!activeTag) return;
    const r = e.currentTarget.getBoundingClientRect();
    onPlace(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
  };
  return (
    <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border border-line bg-surface text-sm shadow-sm">
      {platform === 'instagram' && (<>
        <div className="flex items-center gap-2 p-3"><Avatar />
          <b className="truncate">your_account{collabs.length > 0 && <span className="font-normal"> and <b>{collabs[0].username}</b>{collabs.length > 1 && ` +${collabs.length - 1}`}</span>}</b></div>
        {url && !isVideo ? (
          // Natural image ratio so tag x/y match what Instagram receives
          <div onClick={place} className={`relative ${activeTag ? 'cursor-crosshair ring-2 ring-primary' : ''}`}>
            <img src={url} alt="" className="block h-auto w-full" />
            {tagged.map((t) => (
              <span key={t.username} style={{ left: `${t.x * 100}%`, top: `${t.y * 100}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] text-white ${activeTag === t.username ? 'grad' : 'bg-ink/80'}`}>@{t.username}</span>))}
            {activeTag && <span className="absolute inset-x-0 bottom-0 bg-ink/70 p-1 text-center text-[10px] text-white">Click to place @{activeTag}</span>}
          </div>
        ) : <Media url={url} isVideo={isVideo} />}
        {isVideo && tagged.length > 0 && <p className="px-3 pt-2 text-xs text-muted">With {tagged.map((t) => `@${t.username}`).join(', ')}</p>}
        <div className="flex gap-3 p-3"><Heart size={20} /><MessageCircle size={20} /><Send size={20} /><Bookmark size={20} className="ml-auto" /></div>
        <p className="px-3 pb-3 text-[13px] leading-snug"><b>your_account </b>{caption || <span className="text-muted">Your caption appears here</span>} <Tags tags={tags} /></p>
      </>)}
      {platform === 'facebook' && (<>
        <div className="flex items-center gap-2 p-3"><Avatar />
          <div><b>Your Page</b><p className="flex items-center gap-1 text-xs text-muted">Just now · <Globe size={11} /></p></div></div>
        <p className="px-3 pb-2 text-[13px] leading-snug">{caption || <span className="text-muted">Your caption appears here</span>} <Tags tags={tags} /></p>
        <Media url={url} isVideo={isVideo} ratio="aspect-video" fit="object-contain" />
        <div className="flex justify-around border-t border-line p-2.5 text-muted">
          <span className="flex items-center gap-1"><ThumbsUp size={16} />Like</span>
          <span className="flex items-center gap-1"><MessageSquare size={16} />Comment</span>
          <span className="flex items-center gap-1"><Share2 size={16} />Share</span></div>
      </>)}
      {platform === 'youtube' && (<>
        {isVideo || !url ? <Media url={url} isVideo={isVideo} ratio="aspect-video" fit="object-contain" />
          : <div className="flex aspect-video items-center justify-center bg-primary/5 text-center text-xs text-muted"><Youtube className="mr-1" size={18} />YouTube needs a video</div>}
        <div className="p-3">
          <p className="font-semibold leading-snug">{ytTitle || <span className="text-muted">Your video title</span>}</p>
          <div className="mt-2 flex items-center gap-2"><Avatar /><span className="text-xs text-muted">Your channel · {privacy}</span></div>
          <p className="mt-2 line-clamp-3 text-xs text-muted">{caption} <Tags tags={tags} /></p>
        </div>
      </>)}
    </div>
  );
}
