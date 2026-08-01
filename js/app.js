/**
 * VECTORBYTE - MAIN APPLICATION CONTROLLER
 */

import { NewsAggregatorService } from './api.js';
import { StoreEngine } from './store.js';
import { ReaderManager } from './reader.js';
import { TrendsVisualizer } from './trends.js';

class VectorByteApp {
  constructor() {
    this.api = new NewsAggregatorService();
    this.store = new StoreEngine();
    this.reader = new ReaderManager(this.store);
    this.trends = null;

    this.allFeedItems = [];
    this.activeCategory = 'All';
    this.searchQuery = '';

    this.init();
  }

  async init() {
    this.setupEventListeners();
    this.setupNewsletterForms();
    this.trends = new TrendsVisualizer('trendsCanvas');

    // Load feed
    await this.loadDailyFeed();

    // Setup periodic refresh timer
    setInterval(() => this.checkDailyRefreshTimer(), 60000);
    this.updateSyncStatusDisplay();
  }

  setupEventListeners() {
    // Search bar listener
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderFeed();
      });
    }

    // Category filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeCategory = btn.getAttribute('data-category');
        this.renderFeed();
      });
    });

    // Manual Refresh Feed Button
    const refreshBtn = document.getElementById('refreshFeedBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => this.forceRefreshDailyFeed());
    }

    // Hero Executive Briefing buttons & card click
    const heroCard = document.querySelector('.hero-card');
    if (heroCard) {
      heroCard.style.cursor = 'pointer';
      heroCard.addEventListener('click', (e) => {
        if (!e.target.closest('button') && !e.target.closest('a') && this.allFeedItems.length > 0) {
          this.reader.open(this.allFeedItems[0]);
        }
      });
    }

    const heroReadBtn = document.getElementById('heroReadBtn');
    if (heroReadBtn) {
      heroReadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.allFeedItems.length > 0) {
          this.reader.open(this.allFeedItems[0]);
        }
      });
    }

    const heroListenBtn = document.getElementById('heroListenBtn');
    if (heroListenBtn) {
      heroListenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.allFeedItems.length > 0) {
          this.reader.startAudio(this.allFeedItems[0]);
        }
      });
    }
  }

  setupNewsletterForms() {
    const subscribeModal = document.getElementById('subscribeModal');
    const openSubscribeBtn = document.getElementById('openSubscribeBtn');
    const closeSubscribeModalBtn = document.getElementById('closeSubscribeModalBtn');
    const inlineForm = document.getElementById('inlineSubscribeForm');
    const popupForm = document.getElementById('popupSubscribeForm');

    if (openSubscribeBtn && subscribeModal) {
      openSubscribeBtn.addEventListener('click', () => {
        subscribeModal.classList.add('active');
      });
    }

    if (closeSubscribeModalBtn && subscribeModal) {
      closeSubscribeModalBtn.addEventListener('click', () => {
        subscribeModal.classList.remove('active');
      });
    }

    const handleSubscribe = (email) => {
      const subscribers = JSON.parse(localStorage.getItem('vectorbyte_subscribers') || '[]');
      if (!subscribers.includes(email)) {
        subscribers.push(email);
        localStorage.setItem('vectorbyte_subscribers', JSON.stringify(subscribers));
      }

      const successMsg = document.getElementById('subscribeSuccessMsg');
      if (successMsg) {
        successMsg.style.display = 'block';
        successMsg.textContent = `✓ Subscribed ${email} to VectorByte Daily Briefing!`;
      }

      alert(`🎉 Welcome to VectorByte! ${email} has been subscribed to the daily newsletter.`);

      if (subscribeModal) {
        setTimeout(() => subscribeModal.classList.remove('active'), 1500);
      }
    };

    if (inlineForm) {
      inlineForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('inlineSubscribeEmail');
        if (input && input.value) {
          handleSubscribe(input.value.trim());
          input.value = '';
        }
      });
    }

    if (popupForm) {
      popupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('popupSubscribeEmail');
        if (input && input.value) {
          handleSubscribe(input.value.trim());
          input.value = '';
        }
      });
    }
  }

  async loadDailyFeed() {
    const grid = document.getElementById('contentGrid');
    if (grid) {
      grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--accent-cyan);">Synchronizing global AI & Data sources...</div>';
    }

    let items = this.store.getCachedFeed();

    if (!items || this.store.needsDailyRefresh()) {
      console.log('Daily refresh initiated...');
      items = await this.api.fetchAllDailyUpdates();
      this.store.setCachedFeed(items);
    }

    this.allFeedItems = items || [];
    this.renderHeroBriefing();
    this.renderFeed();
    this.updateSyncStatusDisplay();
  }

  async forceRefreshDailyFeed() {
    const btn = document.getElementById('refreshFeedBtn');
    if (btn) btn.classList.add('spinning');

    console.log('Forced manual daily refresh triggered...');
    const items = await this.api.fetchAllDailyUpdates();
    this.store.setCachedFeed(items);
    this.allFeedItems = items;

    this.renderHeroBriefing();
    this.renderFeed();
    this.updateSyncStatusDisplay();

    setTimeout(() => {
      if (btn) btn.classList.remove('spinning');
    }, 800);
  }

  checkDailyRefreshTimer() {
    if (this.store.needsDailyRefresh()) {
      this.loadDailyFeed();
    } else {
      this.updateSyncStatusDisplay();
    }
  }

  updateSyncStatusDisplay() {
    const syncTimeText = document.getElementById('syncTimeText');
    const lastSync = this.store.getLastSyncTimestamp();

    if (syncTimeText && lastSync) {
      const d = new Date(lastSync);
      const formattedTime = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      syncTimeText.textContent = `Daily Sync: Today at ${formattedTime}`;
    }
  }

  renderHeroBriefing() {
    if (!this.allFeedItems || this.allFeedItems.length === 0) return;
    const hero = this.allFeedItems[0]; // Top story

    const titleEl = document.getElementById('heroTitle');
    const excerptEl = document.getElementById('heroExcerpt');
    const sourceEl = document.getElementById('heroSource');
    const readTimeEl = document.getElementById('heroReadTime');

    if (titleEl) titleEl.textContent = hero.title;
    if (excerptEl) excerptEl.textContent = hero.excerpt;
    if (sourceEl) sourceEl.textContent = `${hero.source} • ${hero.category}`;
    if (readTimeEl) readTimeEl.textContent = hero.readTime;
  }

  renderFeed() {
    const grid = document.getElementById('contentGrid');
    if (!grid) return;

    // Filter logic
    let filtered = this.allFeedItems.filter(item => {
      // Category match
      let catMatch = true;
      if (this.activeCategory === 'Top Tech Blogs') {
        catMatch = item.sourceType === 'top-blog';
      } else if (this.activeCategory === 'Research Papers') {
        catMatch = item.category === 'Research' || item.sourceType === 'arxiv';
      } else if (this.activeCategory === 'GenAI & LLMs') {
        catMatch = item.category === 'GenAI & LLMs';
      } else if (this.activeCategory === 'Big Data & MLOps') {
        catMatch = item.category === 'Big Data & MLOps';
      } else if (this.activeCategory === 'Hardware & Infrastructure') {
        catMatch = item.category === 'Hardware & Infrastructure';
      } else if (this.activeCategory === 'Bookmarked') {
        catMatch = this.store.isBookmarked(item.id);
      }

      // Search match
      let searchMatch = true;
      if (this.searchQuery) {
        searchMatch = item.title.toLowerCase().includes(this.searchQuery) ||
                      item.excerpt.toLowerCase().includes(this.searchQuery) ||
                      item.source.toLowerCase().includes(this.searchQuery);
      }

      return catMatch && searchMatch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--text-muted); background: var(--bg-card); border-radius: 16px; border: 1px dashed var(--border-subtle);">
          <h3 style="font-family: var(--font-heading); margin-bottom: 8px; color: var(--text-main);">No updates found</h3>
          <p>Try adjusting your search query or selecting a different topic filter.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = '';

    filtered.forEach(item => {
      const isSaved = this.store.isBookmarked(item.id);
      const isPaper = item.sourceType === 'arxiv' || item.category === 'Research';

      const card = document.createElement('article');
      card.className = `news-card ${isPaper ? 'paper-card' : ''}`;
      card.style.cursor = 'pointer';

      card.innerHTML = `
        <div>
          <div class="card-header">
            <div class="card-source">
              <span class="card-source-dot" style="background: ${isPaper ? 'var(--accent-purple)' : 'var(--accent-cyan)'}"></span>
              ${item.source}
            </div>
            <span class="badge ${isPaper ? 'badge-purple' : 'badge-cyan'}">${item.impact || 'Update'}</span>
          </div>
          
          ${isPaper && item.author ? `<div class="paper-authors">${item.author}</div>` : ''}

          <h3 class="card-title">${item.title}</h3>
          <p class="card-excerpt">${item.excerpt}</p>
        </div>

        <div class="card-footer">
          <span>${item.readTime || '5 min read'}</span>
          <div class="card-actions">
            <button class="icon-btn ${isSaved ? 'active-bookmark' : ''}" title="Bookmark Story" data-action="bookmark">
              <svg width="16" height="16" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
            </button>

            <button class="icon-btn" title="Listen Audio" data-action="listen">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
              </svg>
            </button>

            <a href="${item.url}" target="_blank" class="icon-btn" title="Open Original Article" data-action="external">
              <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
              </svg>
            </a>

            <button class="btn-secondary" style="padding: 6px 14px; font-size: 0.78rem;" data-action="read">Read Summary</button>
          </div>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (!e.target.closest('button') && !e.target.closest('a')) {
          this.reader.open(item);
        }
      });

      const btnRead = card.querySelector('[data-action="read"]');
      const btnBookmark = card.querySelector('[data-action="bookmark"]');
      const btnListen = card.querySelector('[data-action="listen"]');
      const linkExternal = card.querySelector('[data-action="external"]');

      if (btnRead) {
        btnRead.addEventListener('click', (e) => {
          e.stopPropagation();
          this.reader.open(item);
        });
      }

      if (btnListen) {
        btnListen.addEventListener('click', (e) => {
          e.stopPropagation();
          this.reader.startAudio(item);
        });
      }

      if (linkExternal) {
        linkExternal.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      }

      if (btnBookmark) {
        btnBookmark.addEventListener('click', (e) => {
          e.stopPropagation();
          const added = this.store.toggleBookmark(item);
          btnBookmark.classList.toggle('active-bookmark', added);
          const svg = btnBookmark.querySelector('svg');
          if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
        });
      }

      grid.appendChild(card);
    });
  }
}

// Instantiate on DOM load
document.addEventListener('DOMContentLoaded', () => {
  window.vectorByteApp = new VectorByteApp();
});
