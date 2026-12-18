import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { listThumbnails } from '../../services/mediaService.js';
import { createTemplate, updateTemplate } from '../../services/templateService.js';
import { templateSchema } from '../../utils/schemas.js';
import Button from '../common/Button.jsx';
import Field, { Checkbox } from '../common/Field.jsx';
import Modal from '../common/Modal.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';
import { InstagramFields, YoutubeFields } from '../media/ContentFields.jsx';
import MediaThumb from '../media/MediaThumb.jsx';

const BLANK = {
  templateName: '', templateCategory: 'General', caption: '', hashtags: [], youtubeTitle: '', youtubeDescription: '', youtubeTags: [],
  defaultThumbnailId: null, supportedMediaTypes: ['photo', 'video'],
};

export default function TemplateForm({ template, categories = [], onSaved, onClose }) {
  const toast = useToast();
  const defaults = template ? Object.fromEntries(Object.keys(BLANK).map((key) => [key, template[key] ?? BLANK[key]])) : BLANK;
  const { register, handleSubmit, setValue, watch, formState: { errors: raw, isSubmitting, isDirty } } = useForm({ resolver: zodResolver(templateSchema), defaultValues: defaults });
  const thumbnails = useAsync(() => listThumbnails(), []);
  const values = watch();
  const errors = Object.fromEntries(Object.entries(raw).map(([key, e]) => [key, e.message || e.root?.message || 'Check this field.']));
  const patch = (changes) => Object.entries(changes).forEach(([key, v]) => setValue(key, v, { shouldDirty: true, shouldValidate: Boolean(raw[key]) }));
  const chosen = thumbnails.data?.find((t) => t.id === values.defaultThumbnailId);

  const save = async (form) => {
    try {
      const saved = template ? await updateTemplate(template.id, form) : await createTemplate(form);
      toast.success(template ? 'Template saved' : 'Template created');
      onSaved(saved);
    } catch (error) {
      toast.error(error.message);
    }
  };
  const toggleType = (type) => (on) =>
    patch({ supportedMediaTypes: on ? [...values.supportedMediaTypes, type] : values.supportedMediaTypes.filter((t) => t !== type) });

  return (
    <Modal
      title={template ? 'Edit template' : 'New template'}
      description={template ? 'Media that already uses this template keeps the text it has.' : 'Reusable text for media you publish often.'}
      width="lg"
      onClose={onClose}
      locked={isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" form="template-form" loading={isSubmitting} disabled={template && !isDirty}>{template ? 'Save template' : 'Create template'}</Button>
        </>
      }
    >
      <form id="template-form" onSubmit={handleSubmit(save)} noValidate className="space-y-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Template name" error={errors.templateName}><input className="input" {...register('templateName')} autoFocus placeholder="School event" /></Field>
          <Field label="Category" error={errors.templateCategory}><input className="input" list="template-categories" {...register('templateCategory')} /></Field>
          <datalist id="template-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <section>
          <h3 className="mb-3 flex items-center gap-2 font-semibold"><PlatformIcon platform="instagram" size={18} />Instagram</h3>
          <InstagramFields value={values} onChange={patch} errors={errors} />
        </section>
        <section>
          <h3 className="mb-3 flex items-center gap-2 font-semibold"><PlatformIcon platform="youtube" size={18} />YouTube</h3>
          <YoutubeFields value={values} onChange={patch} errors={errors} tagsKey="youtubeTags" />
        </section>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Default thumbnail" hint="Used for videos when the template is applied.">
            <select className="input" value={values.defaultThumbnailId || ''} onChange={(e) => patch({ defaultThumbnailId: e.target.value || null })}>
              <option value="">None</option>
              {thumbnails.data?.map((t) => <option key={t.id} value={t.id}>{t.thumbnailName}</option>)}
            </select>
          </Field>
          {chosen && <MediaThumb src={chosen.fileUrl} className="h-24 w-full self-end rounded-lg" fit="contain" />}
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Use with</legend>
          <div className="flex gap-6">
            <Checkbox label="Photos" checked={values.supportedMediaTypes.includes('photo')} onChange={toggleType('photo')} />
            <Checkbox label="Videos" checked={values.supportedMediaTypes.includes('video')} onChange={toggleType('video')} />
          </div>
          {errors.supportedMediaTypes && <p className="mt-1.5 text-sm text-bad">{errors.supportedMediaTypes}</p>}
        </fieldset>
      </form>
    </Modal>
  );
}
