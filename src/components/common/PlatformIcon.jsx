import { FaInstagram, FaYoutube } from 'react-icons/fa6';
import { PLATFORM_NAMES } from '../../utils/constants.js';

const ICONS = { instagram: FaInstagram, youtube: FaYoutube };

export default function PlatformIcon({ platform, size = 16, className = '', labelled = false }) {
  const Icon = ICONS[platform];
  return <Icon size={size} className={`shrink-0 ${className}`} {...(labelled ? { role: 'img', 'aria-label': PLATFORM_NAMES[platform] } : { 'aria-hidden': true })} />;
}
