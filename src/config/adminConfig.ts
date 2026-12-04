import { AdminAppConfig } from '../types/game';

export const DEFAULT_ADMIN_CONFIG: AdminAppConfig = {
  supportEmail: 'hababi660@gmail.com',
  adminNotificationEmail: 'hababi660@gmail.com',
  socialLinks: {
    facebook: 'https://facebook.com/NeeTowerFight',
    instagram: 'https://instagram.com/NeeTowerFight',
    youtube: 'https://youtube.com/@NeeTowerFight',
    website: 'https://neetowerfight.com',
    discord: 'https://discord.gg/neetowerfight',
  },
  adSenseClientId: 'ca-pub-6199828614841979',
  adminPin: '6600', // Default admin security PIN (editable in Admin Panel)
  emailNotificationsEnabled: true,
  lastUpdated: new Date().toLocaleDateString(),
};

const ADMIN_CONFIG_STORAGE_KEY = 'nee_tower_admin_config_v1';

export function getStoredAdminConfig(): AdminAppConfig {
  try {
    const raw = localStorage.getItem(ADMIN_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_ADMIN_CONFIG,
        ...parsed,
        socialLinks: {
          ...DEFAULT_ADMIN_CONFIG.socialLinks,
          ...(parsed.socialLinks || {}),
        },
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_ADMIN_CONFIG;
}

export function saveStoredAdminConfig(cfg: AdminAppConfig) {
  try {
    localStorage.setItem(ADMIN_CONFIG_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}
