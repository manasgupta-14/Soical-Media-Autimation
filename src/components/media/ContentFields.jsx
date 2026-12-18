import Field, { TagInput } from '../common/Field.jsx';
import { withHashtags } from '../../utils/format.js';

/**
 * Platform-specific text, shared by the media, template and publish forms.
 * value: { caption, hashtags } or { youtubeTitle, youtubeDescription, tags }
 */
export function InstagramFields({ value, onChange, errors = {} }) {
  const length = withHashtags(value.caption, value.hashtags).length;
  return (
    <div className="space-y-4">
      <Field label="Caption" error={errors.caption} count={length} max={2200}>
        <textarea rows={5} className="input resize-y" value={value.caption} onChange={(e) => onChange({ caption: e.target.value })} placeholder="What should people read under this post?" />
      </Field>
      <Field label="Hashtags" error={errors.hashtags} count={value.hashtags.length} max={30} hint="Press space or Enter after each one.">
        <TagInput value={value.hashtags} onChange={(hashtags) => onChange({ hashtags })} prefix="#" splitOnSpace placeholder="annualday schoollife" />
      </Field>
    </div>
  );
}

export function YoutubeFields({ value, onChange, errors = {}, tagsKey = 'tags', titlePlaceholder = 'Title shown on YouTube' }) {
  const tags = value[tagsKey];
  return (
    <div className="space-y-4">
      <Field label="Video title" error={errors.youtubeTitle} count={value.youtubeTitle.length} max={100}>
        <input className="input" value={value.youtubeTitle} onChange={(e) => onChange({ youtubeTitle: e.target.value })} placeholder={titlePlaceholder} />
      </Field>
      <Field label="Description" error={errors.youtubeDescription} count={value.youtubeDescription.length} max={5000}>
        <textarea rows={5} className="input resize-y" value={value.youtubeDescription} onChange={(e) => onChange({ youtubeDescription: e.target.value })} />
      </Field>
      <Field label="Tags" error={errors[tagsKey]} count={tags.join(',').length} max={500} hint="Press Enter or comma after each one.">
        <TagInput value={tags} onChange={(next) => onChange({ [tagsKey]: next })} placeholder="school event, dance" />
      </Field>
    </div>
  );
}
