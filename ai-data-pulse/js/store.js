/**
 * SYNAPSE AI & DATA PULSE - STORE & STORAGE ENGINE
 * Handles bookmarks, read history, daily refresh timing, and localStorage persistence.
 */

export class StoreEngine {
  constructor() {
    this.STORAGE_KEY_BOOKMARKS = 'vectorbyte_bookmarks_v1';
    this.STORAGE_KEY_READ_HISTORY = 'vectorbyte_read_history_v1';
    this.STORAGE_KEY_LAST_SYNC = 'vectorbyte_last_sync_v1';
    this.STORAGE_KEY_CACHED_FEED = 'vectorbyte_cached_feed_v1';
  }

  // Bookmarks
  getBookmarks() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_BOOKMARKS)) || [];
    } catch {
      return [];
    }
  }

  isBookmarked(id) {
    const list = this.getBookmarks();
    return list.some(item => item.id === id);
  }

  toggleBookmark(item) {
    let list = this.getBookmarks();
    const index = list.findIndex(i => i.id === item.id);
    let added = false;

    if (index >= 0) {
      list.splice(index, 1);
    } else {
      list.unshift(item);
      added = true;
    }

    localStorage.setItem(this.STORAGE_KEY_BOOKMARKS, JSON.stringify(list));
    return added;
  }

  // Read History
  getReadHistory() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY_READ_HISTORY)) || [];
    } catch {
      return [];
    }
  }

  markAsRead(id) {
    const history = this.getReadHistory();
    if (!history.includes(id)) {
      history.push(id);
      localStorage.setItem(this.STORAGE_KEY_READ_HISTORY, JSON.stringify(history));
    }
  }

  // Sync Timestamp & Cache
  getLastSyncTimestamp() {
    return localStorage.getItem(this.STORAGE_KEY_LAST_SYNC) || null;
  }

  setLastSyncTimestamp(timestampStr) {
    localStorage.setItem(this.STORAGE_KEY_LAST_SYNC, timestampStr);
  }

  getCachedFeed() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_CACHED_FEED);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  setCachedFeed(feedItems) {
    localStorage.setItem(this.STORAGE_KEY_CACHED_FEED, JSON.stringify(feedItems));
    this.setLastSyncTimestamp(new Date().toISOString());
  }

  // Daily Refresh Check
  needsDailyRefresh() {
    const lastSync = this.getLastSyncTimestamp();
    if (!lastSync) return true;
    
    const lastDate = new Date(lastSync);
    const now = new Date();
    
    // Refresh if last sync was on a previous calendar day or older than 12 hours
    const isDifferentDay = lastDate.getDate() !== now.getDate() || lastDate.getMonth() !== now.getMonth();
    const hoursDiff = (now - lastDate) / (1000 * 3600);
    
    return isDifferentDay || hoursDiff >= 12;
  }
}
