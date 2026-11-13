export type MarketPreferences = {
  favoriteIds: string[];
  recentIds: string[];
};

export function emptyPreferences(): MarketPreferences {
  return { favoriteIds: [], recentIds: [] };
}

export function toggleFavorite(preferences: MarketPreferences, id: string): MarketPreferences {
  const favoriteIds = preferences.favoriteIds.includes(id)
    ? preferences.favoriteIds.filter((item) => item !== id)
    : [...preferences.favoriteIds, id];
  return { ...preferences, favoriteIds };
}

export function rememberOpen(preferences: MarketPreferences, id: string): MarketPreferences {
  return {
    ...preferences,
    recentIds: [id, ...preferences.recentIds.filter((item) => item !== id)].slice(0, 8),
  };
}
