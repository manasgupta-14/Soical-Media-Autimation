import { Copy } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';
import { copyText, withHashtags } from '../../utils/format.js';
import Button from '../common/Button.jsx';
import Modal from '../common/Modal.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';
import MediaThumb from '../media/MediaThumb.jsx';

const Empty = () => <p className="text-sm text-muted">Nothing written for this platform.</p>;

export default function TemplatePreview({ template, onClose, onEdit, onApply }) {
  const toast = useToast();
  const caption = withHashtags(template.caption, template.hashtags);
  return (
    <Modal
      title={template.templateName}
      description={template.templateCategory}
      width="lg"
      onClose={onClose}
      footer={<><Button variant="secondary" onClick={onEdit}>Edit</Button><Button onClick={onApply}>Apply to media</Button></>}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-semibold"><PlatformIcon platform="instagram" size={18} />Instagram</h3>
            {caption && <Button variant="ghost" size="sm" icon={Copy} onClick={async () => { await copyText(caption); toast.success('Caption and hashtags copied'); }}>Copy</Button>}
          </div>
          {caption ? (
            <div className="rounded-xl bg-canvas p-4 text-[15px] break-words whitespace-pre-wrap">
              {template.caption}
              {template.hashtags.length > 0 && <p className="mt-3 text-iris-600">{template.hashtags.map((t) => `#${t}`).join(' ')}</p>}
            </div>
          ) : <Empty />}
        </section>
        <section className="min-w-0">
          <h3 className="mb-3 flex h-8 items-center gap-2 font-semibold"><PlatformIcon platform="youtube" size={18} />YouTube</h3>
          {template.youtubeTitle || template.youtubeDescription ? (
            <div className="rounded-xl bg-canvas p-4 break-words">
              <p className="font-semibold">{template.youtubeTitle || 'No title'}</p>
              <p className="mt-2 text-sm whitespace-pre-wrap text-muted">{template.youtubeDescription}</p>
              {template.youtubeTags.length > 0 && <p className="mt-3 text-sm">Tags: {template.youtubeTags.join(', ')}</p>}
            </div>
          ) : <Empty />}
          {template.thumbnailUrl && <MediaThumb src={template.thumbnailUrl} className="mt-3 aspect-video w-full rounded-xl" />}
        </section>
      </div>
    </Modal>
  );
}
