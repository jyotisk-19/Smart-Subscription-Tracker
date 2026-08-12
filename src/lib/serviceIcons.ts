export interface ServiceDefinition {
  name: string;
  icon: string;
  color: string;
  category: string;
}

// A curated list of popular subscription services with brand-ish colors and
// Iconify "simple-icons" glyphs, used to auto-fill icon/color when a user
// types a matching service name, and to render recognizable logos throughout
// the UI (subscription list, calendar, detail page, etc).
export const POPULAR_SERVICES: ServiceDefinition[] = [
  { name: 'Netflix', icon: 'simple-icons:netflix', color: '#E50914', category: 'Streaming' },
  { name: 'Disney+', icon: 'simple-icons:disneyplus', color: '#113CCF', category: 'Streaming' },
  { name: 'Hulu', icon: 'simple-icons:hulu', color: '#1CE783', category: 'Streaming' },
  { name: 'Amazon Prime Video', icon: 'simple-icons:primevideo', color: '#00A8E1', category: 'Streaming' },
  { name: 'HBO Max', icon: 'simple-icons:hbo', color: '#8B5CF6', category: 'Streaming' },
  { name: 'Apple TV+', icon: 'simple-icons:appletv', color: '#000000', category: 'Streaming' },
  { name: 'Paramount+', icon: 'simple-icons:paramountplus', color: '#0064FF', category: 'Streaming' },
  { name: 'YouTube Premium', icon: 'simple-icons:youtube', color: '#FF0000', category: 'Streaming' },
  { name: 'Spotify', icon: 'simple-icons:spotify', color: '#1DB954', category: 'Music' },
  { name: 'Apple Music', icon: 'simple-icons:applemusic', color: '#FA243C', category: 'Music' },
  { name: 'YouTube Music', icon: 'simple-icons:youtubemusic', color: '#FF0000', category: 'Music' },
  { name: 'Tidal', icon: 'simple-icons:tidal', color: '#000000', category: 'Music' },
  { name: 'SoundCloud', icon: 'simple-icons:soundcloud', color: '#FF7700', category: 'Music' },
  { name: 'Notion', icon: 'simple-icons:notion', color: '#000000', category: 'Productivity' },
  { name: 'Slack', icon: 'simple-icons:slack', color: '#4A154B', category: 'Productivity' },
  { name: 'Microsoft 365', icon: 'simple-icons:microsoftoffice', color: '#D83B01', category: 'Productivity' },
  { name: 'Adobe Creative Cloud', icon: 'simple-icons:adobecreativecloud', color: '#DA1F26', category: 'Productivity' },
  { name: 'Canva', icon: 'simple-icons:canva', color: '#00C4CC', category: 'Productivity' },
  { name: 'Figma', icon: 'simple-icons:figma', color: '#F24E1E', category: 'Productivity' },
  { name: 'Zoom', icon: 'simple-icons:zoom', color: '#2D8CFF', category: 'Productivity' },
  { name: 'Linear', icon: 'simple-icons:linear', color: '#5E6AD2', category: 'Productivity' },
  { name: 'Todoist', icon: 'simple-icons:todoist', color: '#E44332', category: 'Productivity' },
  { name: 'Evernote', icon: 'simple-icons:evernote', color: '#00A82D', category: 'Productivity' },
  { name: 'Google One', icon: 'simple-icons:googledrive', color: '#4285F4', category: 'Cloud Storage' },
  { name: 'Dropbox', icon: 'simple-icons:dropbox', color: '#0061FF', category: 'Cloud Storage' },
  { name: 'iCloud+', icon: 'simple-icons:icloud', color: '#3693F3', category: 'Cloud Storage' },
  { name: 'OneDrive', icon: 'simple-icons:microsoftonedrive', color: '#0078D4', category: 'Cloud Storage' },
  { name: 'Xbox Game Pass', icon: 'simple-icons:xbox', color: '#107C10', category: 'Gaming' },
  { name: 'PlayStation Plus', icon: 'simple-icons:playstation', color: '#003791', category: 'Gaming' },
  { name: 'Nintendo Switch Online', icon: 'simple-icons:nintendoswitch', color: '#E60012', category: 'Gaming' },
  { name: 'Steam', icon: 'simple-icons:steam', color: '#1B2838', category: 'Gaming' },
  { name: 'Discord Nitro', icon: 'simple-icons:discord', color: '#5865F2', category: 'Gaming' },
  { name: 'The New York Times', icon: 'simple-icons:newyorktimes', color: '#000000', category: 'News & Media' },
  { name: 'The Washington Post', icon: 'simple-icons:thewashingtonpost', color: '#000000', category: 'News & Media' },
  { name: 'Medium', icon: 'simple-icons:medium', color: '#000000', category: 'News & Media' },
  { name: 'Audible', icon: 'simple-icons:audible', color: '#F8991C', category: 'News & Media' },
  { name: 'Kindle Unlimited', icon: 'mdi:kindle', color: '#FF9900', category: 'News & Media' },
  { name: 'Strava', icon: 'simple-icons:strava', color: '#FC4C02', category: 'Fitness & Health' },
  { name: 'Peloton', icon: 'simple-icons:peloton', color: '#181A1D', category: 'Fitness & Health' },
  { name: 'MyFitnessPal', icon: 'simple-icons:myfitnesspal', color: '#0066CC', category: 'Fitness & Health' },
  { name: 'Headspace', icon: 'mdi:meditation', color: '#F47D31', category: 'Fitness & Health' },
  { name: 'Calm', icon: 'mdi:weather-night', color: '#3E64D6', category: 'Fitness & Health' },
  { name: 'GitHub', icon: 'simple-icons:github', color: '#181717', category: 'Productivity' },
  { name: 'ChatGPT Plus', icon: 'simple-icons:openai', color: '#10A37F', category: 'Productivity' },
  { name: 'Claude Pro', icon: 'simple-icons:anthropic', color: '#D97757', category: 'Productivity' },
  { name: 'LinkedIn Premium', icon: 'simple-icons:linkedin', color: '#0A66C2', category: 'Productivity' },
  { name: 'VPN Service', icon: 'mdi:shield-lock-outline', color: '#4CAF50', category: 'Utilities' },
  { name: 'Electricity', icon: 'mdi:flash-outline', color: '#facc15', category: 'Utilities' },
  { name: 'Internet', icon: 'mdi:wifi', color: '#60a5fa', category: 'Utilities' },
  { name: 'Phone Plan', icon: 'mdi:cellphone', color: '#818cf8', category: 'Utilities' },
  { name: 'Coursera', icon: 'simple-icons:coursera', color: '#0056D2', category: 'Education' },
  { name: 'Udemy', icon: 'simple-icons:udemy', color: '#A435F0', category: 'Education' },
  { name: 'Duolingo', icon: 'simple-icons:duolingo', color: '#58CC02', category: 'Education' },
  { name: 'MasterClass', icon: 'mdi:school-outline', color: '#E50914', category: 'Education' },
];

export function findServiceMatch(query: string): ServiceDefinition | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return (
    POPULAR_SERVICES.find((s) => s.name.toLowerCase() === q) ||
    POPULAR_SERVICES.find((s) => s.name.toLowerCase().startsWith(q)) ||
    POPULAR_SERVICES.find((s) => s.name.toLowerCase().includes(q))
  );
}

export function searchServices(query: string, limit = 6): ServiceDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return POPULAR_SERVICES.filter((s) => s.name.toLowerCase().includes(q)).slice(0, limit);
}

export const FALLBACK_ICON = 'mdi:credit-card-outline';
export const FALLBACK_COLOR = '#03DAC6';
