import { Eye, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFormat } from '../../hooks/useFormat.js';
import { duration, fileSize } from '../../utils/format.js';
import { IconButton } from '../common/Button.jsx';
import { PlatformLanes } from '../common/StatusBadge.jsx';
import MediaThumb from './MediaThumb.jsx';

const typeLabel = (media) => (media.mediaType === 'video' ? `Video${media.duration ? `, ${duration(media.duration)}` : ''}` : 'Photo');

export function MediaCard({ media, selected, onToggle, onPreview, onDelete }) {
  const format = useFormat();
  return (
    <article className={`panel group relative overflow-hidden transition-shadow ${selected ? 'ring-2 ring-wine-600' : 'hover:shadow-raised'}`}>
      <div className="relative">
        <button type="button" onClick={() => onPreview(media)} aria-label={`Preview ${media.mediaName}`} className="block w-full -outline-offset-2">
          <MediaThumb src={media.thumbnailUrl} type={media.mediaType} badge className="aspect-[4/3] w-full" />
        </button>
        <label className="absolute top-0 left-0 grid size-12 cursor-pointer place-items-center">
          <span className="grid size-7 place-items-center rounded-md bg-white/90 shadow-sm">
            <input type="checkbox" className="check" checked={selected} onChange={() => onToggle(media.id)} aria-label={`Select ${media.mediaName}`} />
          </span>
        </label>
      </div>
      <div className="p-3 sm:p-4">
        <div className="flex items-start gap-1">
          <h3 className="min-w-0 flex-1 truncate font-semibold"><Link to={`/media/${media.id}`} className="hover:text-wine-600" title={media.mediaName}>{media.mediaName}</Link></h3>
          <IconButton icon={Trash2} label={`Delete ${media.mediaName}`} size={16} onClick={() => onDelete(media)} className="-mt-1.5 -mr-1.5 hover:!bg-bad-soft hover:!text-bad" />
        </div>
        <dl className="mt-1 space-y-0.5 text-[13px] text-muted">
          <div className="flex justify-between gap-2"><dt className="sr-only">Type</dt><dd>{typeLabel(media)}</dd><dt className="sr-only">Size</dt><dd>{fileSize(media.fileSize)}</dd></div>
          <div className="flex flex-wrap justify-between gap-x-2"><dt className="sr-only">Template</dt><dd className="max-w-full min-w-0 truncate">{media.templateName || 'No template'}</dd><dt className="sr-only">Added</dt><dd className="whitespace-nowrap">{format.date(media.createdAt)}</dd></div>
        </dl>
        <PlatformLanes publishing={media.publishing} className="mt-3" />
      </div>
    </article>
  );
}

export function MediaTable({ items, selection, onPreview, onDelete, allSelected, onToggleAll }) {
  const format = useFormat();
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr className="[&>th]:px-3 [&>th]:py-3 [&>th]:font-medium">
            <th className="w-12 !pl-5"><input type="checkbox" className="check block" checked={allSelected} onChange={onToggleAll} aria-label="Select all on this page" /></th>
            <th>Media</th><th>Type</th><th>Size</th><th>Template</th><th>Added</th><th className="w-44">Status</th><th className="w-24"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((media) => (
            <tr key={media.id} className={`[&>td]:px-3 [&>td]:py-2.5 ${selection.has(media.id) ? 'bg-wine-50' : 'hover:bg-canvas'}`}>
              <td className="!pl-5"><input type="checkbox" className="check block" checked={selection.has(media.id)} onChange={() => selection.toggle(media.id)} aria-label={`Select ${media.mediaName}`} /></td>
              <td><div className="flex items-center gap-3"><MediaThumb src={media.thumbnailUrl} type={media.mediaType} /><Link to={`/media/${media.id}`} className="max-w-60 truncate font-medium hover:text-wine-600">{media.mediaName}</Link></div></td>
              <td className="whitespace-nowrap">{typeLabel(media)}</td>
              <td className="whitespace-nowrap">{fileSize(media.fileSize)}</td>
              <td className="max-w-40 truncate">{media.templateName || <span className="text-muted">None</span>}</td>
              <td className="whitespace-nowrap">{format.date(media.createdAt)}</td>
              <td><PlatformLanes publishing={media.publishing} /></td>
              <td><div className="flex"><IconButton icon={Eye} label={`Preview ${media.mediaName}`} onClick={() => onPreview(media)} /><IconButton icon={Trash2} label={`Delete ${media.mediaName}`} onClick={() => onDelete(media)} /></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
