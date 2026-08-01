/**
 * SYNAPSE AI & DATA PULSE - READER MODAL & AUDIO SYNTHESIZER
 * Manages full story reading drawer & Web Speech API Text-to-Speech playback.
 */

export class ReaderManager {
  constructor(storeEngine) {
    this.store = storeEngine;
    this.currentItem = null;
    this.synth = window.speechSynthesis || null;
    this.utterance = null;
    this.isPlayingAudio = false;
    this.speechRate = 1.0;

    this.initDOM();
  }

  initDOM() {
    this.modalOverlay = document.getElementById('readerModal');
    this.modalDrawer = document.getElementById('modalDrawer');
    this.btnClose = document.getElementById('modalCloseBtn');
    
    this.audioBar = document.getElementById('audioPlayerBar');
    this.btnPlayPause = document.getElementById('audioPlayPauseBtn');
    this.btnSpeed = document.getElementById('audioSpeedBtn');
    this.btnStop = document.getElementById('audioStopBtn');
    this.audioTitleText = document.getElementById('audioTitleText');
    this.audioSourceText = document.getElementById('audioSourceText');

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => this.close());
    }

    if (this.modalOverlay) {
      this.modalOverlay.addEventListener('click', (e) => {
        if (e.target === this.modalOverlay) this.close();
      });
    }

    if (this.btnPlayPause) {
      this.btnPlayPause.addEventListener('click', () => this.togglePlayPause());
    }

    if (this.btnSpeed) {
      this.btnSpeed.addEventListener('click', () => this.cycleSpeed());
    }

    if (this.btnStop) {
      this.btnStop.addEventListener('click', () => this.stopAudio());
    }
  }

  open(item) {
    this.currentItem = item;
    this.store.markAsRead(item.id);

    // Update modal content
    const categoryBadge = document.getElementById('modalCategoryBadge');
    const impactBadge = document.getElementById('modalImpactBadge');
    const title = document.getElementById('modalTitle');
    const author = document.getElementById('modalAuthor');
    const date = document.getElementById('modalDate');
    const readTime = document.getElementById('modalReadTime');
    const excerpt = document.getElementById('modalExcerpt');
    const takeawaysList = document.getElementById('modalTakeawaysList');
    const btnSource = document.getElementById('modalSourceBtn');
    const btnBookmark = document.getElementById('modalBookmarkBtn');
    const btnListen = document.getElementById('modalListenBtn');

    if (categoryBadge) categoryBadge.textContent = item.category;
    if (impactBadge) impactBadge.textContent = item.impact;
    if (title) title.textContent = item.title;
    if (author) author.textContent = `Source: ${item.source} (${item.author || 'Editorial'})`;
    if (date) date.textContent = new Date(item.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    if (readTime) readTime.textContent = item.readTime || '5 min read';
    if (excerpt) excerpt.textContent = item.excerpt;

    if (takeawaysList) {
      takeawaysList.innerHTML = '';
      (item.takeaways || []).forEach(point => {
        const li = document.createElement('li');
        li.textContent = point;
        takeawaysList.appendChild(li);
      });
    }

    if (btnSource) {
      btnSource.href = item.url;
      btnSource.target = '_blank';
    }

    if (btnBookmark) {
      const isSaved = this.store.isBookmarked(item.id);
      btnBookmark.innerHTML = isSaved ? '★ Bookmarked' : '☆ Bookmark';
      btnBookmark.onclick = () => {
        const added = this.store.toggleBookmark(item);
        btnBookmark.innerHTML = added ? '★ Bookmarked' : '☆ Bookmark';
      };
    }

    if (btnListen) {
      btnListen.onclick = () => this.startAudio(item);
    }

    this.modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Text-To-Speech Playback
  startAudio(item) {
    if (!this.synth) {
      alert('Text-to-speech is not supported in this browser environment.');
      return;
    }

    this.synth.cancel(); // Stop ongoing speech

    const textToRead = `${item.title}. Published by ${item.source}. Executive Summary: ${item.excerpt}. Key Takeaways: ${(item.takeaways || []).join('. ')}`;

    this.utterance = new SpeechSynthesisUtterance(textToRead);
    this.utterance.rate = this.speechRate;

    // Pick crisp voice if available
    const voices = this.synth.getVoices();
    const preferredVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha')));
    if (preferredVoice) this.utterance.voice = preferredVoice;

    this.utterance.onend = () => {
      this.isPlayingAudio = false;
      this.updateAudioBarUI();
    };

    this.synth.speak(this.utterance);
    this.isPlayingAudio = true;

    if (this.audioTitleText) this.audioTitleText.textContent = item.title;
    if (this.audioSourceText) this.audioSourceText.textContent = `${item.source} • ${item.readTime}`;
    this.audioBar.classList.add('visible');
    this.updateAudioBarUI();
  }

  togglePlayPause() {
    if (!this.synth) return;

    if (this.synth.speaking) {
      if (this.synth.paused) {
        this.synth.resume();
        this.isPlayingAudio = true;
      } else {
        this.synth.pause();
        this.isPlayingAudio = false;
      }
    } else if (this.currentItem) {
      this.startAudio(this.currentItem);
    }
    this.updateAudioBarUI();
  }

  cycleSpeed() {
    const rates = [1.0, 1.25, 1.5, 2.0];
    const currentIndex = rates.indexOf(this.speechRate);
    this.speechRate = rates[(currentIndex + 1) % rates.length];
    
    if (this.btnSpeed) this.btnSpeed.textContent = `${this.speechRate}x`;
    if (this.synth && this.synth.speaking && this.currentItem) {
      this.startAudio(this.currentItem);
    }
  }

  stopAudio() {
    if (this.synth) this.synth.cancel();
    this.isPlayingAudio = false;
    this.audioBar.classList.remove('visible');
  }

  updateAudioBarUI() {
    if (this.btnPlayPause) {
      this.btnPlayPause.innerHTML = this.isPlayingAudio 
        ? '<svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>' 
        : '<svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    }
  }
}
