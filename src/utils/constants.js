export const PLATFORMS = ['instagram', 'youtube'];
export const PLATFORM_NAMES = { instagram: 'Instagram', youtube: 'YouTube' };

export const ACCEPTED_MEDIA = '.jpg,.jpeg,.png,.webp,.mp4,.mov';
export const ACCEPTED_IMAGES = '.jpg,.jpeg,.png,.webp';

export const PRIVACY_OPTIONS = [
  { value: 'private', label: 'Private' },
  { value: 'unlisted', label: 'Unlisted' },
  { value: 'public', label: 'Public' },
];

// Categories a video can be assigned to, from YouTube's videoCategories list.
export const YOUTUBE_CATEGORIES = [
  ['1', 'Film & Animation'], ['2', 'Autos & Vehicles'], ['10', 'Music'], ['15', 'Pets & Animals'], ['17', 'Sports'],
  ['19', 'Travel & Events'], ['20', 'Gaming'], ['22', 'People & Blogs'], ['23', 'Comedy'], ['24', 'Entertainment'],
  ['25', 'News & Politics'], ['26', 'Howto & Style'], ['27', 'Education'], ['28', 'Science & Technology'], ['29', 'Nonprofits & Activism'],
];

export const isActive = (status) => status === 'pending' || status === 'processing';
