import { z } from 'zod';

// The server checks the same rules again. These give an answer before anything is sent.
const noAngles = (value) => !/[<>]/.test(value);

export const contentFields = {
  caption: z.string().max(2200, 'Instagram captions can be up to 2,200 characters.'),
  hashtags: z.array(z.string()).max(30, 'Instagram allows at most 30 hashtags.'),
  youtubeTitle: z.string().max(100, 'YouTube titles can be up to 100 characters.').refine(noAngles, 'YouTube titles cannot contain < or >.'),
  youtubeDescription: z.string().max(5000, 'YouTube descriptions can be up to 5,000 characters.').refine(noAngles, 'YouTube descriptions cannot contain < or >.'),
};

const tags = z.array(z.string()).refine((list) => list.join(',').length <= 500, 'YouTube tags can be 500 characters in total.');

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email('Enter a valid email address.')),
  password: z.string().min(1, 'Enter your password.'),
});

export const mediaSchema = z.object({ mediaName: z.string().trim().min(1, 'Enter a media name.').max(200), ...contentFields, tags });

export const templateSchema = z.object({
  templateName: z.string().trim().min(1, 'Enter a template name.').max(120),
  templateCategory: z.string().trim().max(60),
  ...contentFields,
  youtubeTags: tags,
  defaultThumbnailId: z.string().nullable(),
  supportedMediaTypes: z.array(z.string()).min(1, 'Choose at least one media type.'),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z.string().min(10, 'Use at least 10 characters.').max(72, 'Use at most 72 characters.'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'The passwords do not match.' });
