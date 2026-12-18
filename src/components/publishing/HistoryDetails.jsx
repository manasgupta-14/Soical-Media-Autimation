import { ExternalLink, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFormat } from '../../hooks/useFormat.js';
import { PLATFORM_NAMES, PRIVACY_OPTIONS, YOUTUBE_CATEGORIES } from '../../utils/constants.js';
import { withHashtags } from '../../utils/format.js';
import Button from '../common/Button.jsx';
import Modal from '../common/Modal.jsx';
import Notice from '../common/Notice.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import MediaThumb from '../media/MediaThumb.jsx';

const Row = ({ label, children }) => children ? (
  <div className="grid gap-x-4 py-2 sm:grid-cols-[9rem_1fr]"><dt className="text-muted">{label}</dt><dd className="min-w-0 break-words whitespace-pre-wrap">{children}</dd></div>
) : null;

export default function HistoryDetails({ record, onClose, onRetry, retrying }) {
  const format = useFormat();
  const { content = {}, platform } = record;
  return (
    <Modal
      title={record.mediaName}
      width="lg"
      onClose={onClose}
      footer={
        <>
          {record.mediaExists && <Button variant="secondary" to={`/media/${record.mediaId}`}>Open media</Button>}
          {record.publishedUrl && <Button href={record.publishedUrl} icon={ExternalLink}>Open post</Button>}
          {record.retryable && <Button icon={RotateCcw} loading={retrying} onClick={() => onRetry(record)}>Retry</Button>}
        </>
      }
    >
      <div className="flex items-center gap-4">
        <MediaThumb src={record.thumbnailUrl} type={record.mediaType} carousel={record.carouselCount > 0} className="size-20 rounded-xl" />
        <div className="space-y-2">
          <p className="flex items-center gap-2 font-medium"><PlatformIcon platform={platform} size={18} />{PLATFORM_NAMES[platform]}{record.accountName && <span className="font-normal text-muted">{record.accountName}</span>}</p>
          <StatusBadge status={record.publishingStatus} isDemo={record.isDemo} />
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {record.isDemo && <Notice tone="warning" title="Demo result">This was simulated in demo mode. Nothing was posted to {PLATFORM_NAMES[platform]}, so there is no post to open.</Notice>}
        {record.errorMessage && <Notice tone="error" title="Why it failed">{record.errorMessage}</Notice>}
        {record.warningMessage && <Notice tone="warning" title="Worth checking">{record.warningMessage}</Notice>}
      </div>
      <dl className="mt-4 divide-y divide-line text-sm">
        <Row label="Published">{format.dateTime(record.publishedAt)}</Row>
        <Row label="Started">{format.dateTime(record.createdAt)}</Row>
        <Row label={record.isDemo ? 'Demo ID' : 'Post ID'}>{record.externalPostId}</Row>
        <Row label="Template">{record.templateName}</Row>
        {platform === 'instagram' ? (
          <Row label="Caption">{withHashtags(content.caption, content.hashtags)}</Row>
        ) : (
          <>
            <Row label="Title">{content.title}</Row>
            <Row label="Description">{content.description}</Row>
            <Row label="Tags">{content.tags?.join(', ')}</Row>
            <Row label="Who can watch">{PRIVACY_OPTIONS.find((o) => o.value === content.privacyStatus)?.label}</Row>
            <Row label="Category">{YOUTUBE_CATEGORIES.find(([id]) => id === content.categoryId)?.[1]}</Row>
            <Row label="Made for kids">{content.madeForKids ? 'Yes' : 'No'}</Row>
          </>
        )}
        {record.attempts.length > 0 && (
          <div className="py-3">
            <p className="mb-2 text-muted">Attempts</p>
            <ol className="space-y-2">
              {record.attempts.map((attempt, index) => (
                <li key={attempt.startedAt} className="flex flex-wrap items-baseline gap-x-3">
                  <span className="text-muted tabular-nums">{index + 1}.</span>
                  <span>{format.dateTime(attempt.finishedAt)}</span>
                  <span className={attempt.result === 'failed' ? 'min-w-0 text-bad' : 'text-good'}>{attempt.result === 'failed' ? attempt.errorMessage : record.isDemo ? 'Simulated' : 'Published'}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </dl>
    </Modal>
  );
}
