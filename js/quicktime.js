/**
 * Mac OS X 10.0.4 QuickTime Player
 * Audio player with full playback controls
 */

class QuickTimePlayer {
    constructor() {
        this.windowCounter = 0;
        this.audio = null;
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 0;
        this.volume = 1.0;
        this.activeWindowId = null; // Track the active QuickTime window for reuse
    }

    /**
     * Open a new QuickTime Player window
     */
    openNewWindow(file = null) {
        const windowId = `quicktime-${++this.windowCounter}`;
        
        // Parse file info if provided
        let audioPath = 'assets/audio/Evanescence-BringMeToLife.mp3';
        let windowTitle = 'QuickTime Player';
        let artist = 'Evanescence';
        let title = 'Bring Me To Life';
        
        if (file) {
            audioPath = file.audioPath || `assets/${file.name}`;
            windowTitle = file.name || 'QuickTime Player';
            const parsed = this.parseAudioFileName(file.name);
            artist = parsed.artist;
            title = parsed.title;
        }
        
        // Create window content
        const content = this.createPlayerContent(windowId, audioPath, artist, title);
        
        // Create the window
        const windowInfo = window.windowManager.createWindow({
            id: windowId,
            title: windowTitle,
            width: 420,
            height: 200,
            x: 200 + (this.windowCounter * 30),
            y: 100 + (this.windowCounter * 30),
            content: content,
            app: 'QuickTime Player',
            resizable: false,
            onClose: () => {
                this.cleanup(windowId);
                // Clear from running apps so a new one can be opened
                if (window.apps && window.apps.runningApps) {
                    window.apps.runningApps.delete('QuickTime Player');
                }
                // Update dock running indicator
                if (window.dock) {
                    window.dock.setAppRunning('quicktime', false);
                }
            }
        });

        // Track this as the active window
        this.activeWindowId = windowId;

        // Initialize audio
        this.initAudio(windowId);

        return windowInfo;
    }

    /**
     * Load a new file into an existing QuickTime window
     */
    loadFile(windowId, file) {
        // Parse file info
        const audioPath = file.audioPath || `assets/${file.name}`;
        const parsed = this.parseAudioFileName(file.name);
        const artist = parsed.artist;
        const title = parsed.title;
        
        // Update audio source
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (!audioElement) return;
        
        // Stop current playback
        audioElement.pause();
        
        // Update source and reload
        audioElement.src = audioPath;
        audioElement.load();
        
        // Update UI - artist and title
        const container = document.querySelector(`[data-window-id="${windowId}"]`);
        if (container) {
            const artistEl = container.querySelector('.quicktime-artist');
            const titleEl = container.querySelector('.quicktime-title');
            if (artistEl) artistEl.textContent = artist;
            if (titleEl) titleEl.textContent = title;
        }
        
        // Update window title
        if (window.windowManager) {
            window.windowManager.setWindowTitle(windowId, file.name || 'QuickTime Player');
        }
        
        // Reset progress display
        const progressFill = document.getElementById(`progress-fill-${windowId}`);
        const progressHandle = document.getElementById(`progress-handle-${windowId}`);
        const currentTimeDisplay = document.getElementById(`current-time-${windowId}`);
        
        if (progressFill) progressFill.style.width = '0%';
        if (progressHandle) progressHandle.style.left = '0%';
        if (currentTimeDisplay) currentTimeDisplay.textContent = '0:00';
        
        // Auto-play the new song
        audioElement.play().catch(err => {
            console.error('Playback error:', err);
        });
    }

    /**
     * Play a file - reuses existing window if available, otherwise creates new one
     */
    playFile(file) {
        // Check if there's an active QuickTime window that still exists
        if (this.activeWindowId && window.windowManager.windows.has(this.activeWindowId)) {
            // Reuse existing window - load new file and play
            this.loadFile(this.activeWindowId, file);
        } else {
            // Create new window
            this.openNewWindow(file);
            
            // Auto-play after creation (with a small delay to ensure audio is initialized)
            setTimeout(() => {
                const audioElement = document.getElementById(`audio-${this.activeWindowId}`);
                if (audioElement) {
                    audioElement.play().catch(err => {
                        console.error('Playback error:', err);
                    });
                }
            }, 100);
        }
    }

    /**
     * Parse audio filename to extract artist and title
     */
    parseAudioFileName(filename) {
        if (!filename) return { artist: 'Unknown Artist', title: 'Unknown Title' };
        
        // Remove .mp3 extension
        let name = filename.replace(/\.mp3$/i, '');
        
        // Try to parse patterns like "Artist - Title" or "Artist - Title (Official Video)"
        const dashMatch = name.match(/^(.+?)\s*-\s*(.+?)(?:\s*\(.*\))?$/);
        if (dashMatch) {
            return {
                artist: dashMatch[1].trim(),
                title: dashMatch[2].trim()
            };
        }
        
        // If no dash, use filename as title
        return {
            artist: 'Unknown Artist',
            title: name
        };
    }

    /**
     * Create QuickTime Player window content
     */
    createPlayerContent(windowId, audioPath, artist, title) {
        const container = document.createElement('div');
        container.className = 'quicktime-container';
        container.dataset.windowId = windowId;
        
        container.innerHTML = `
            <div class="quicktime-content">
                <!-- Song Info Display -->
                <div class="quicktime-info">
                    <div class="quicktime-artist">${artist}</div>
                    <div class="quicktime-title">${title}</div>
                </div>
                
                <!-- Progress Bar -->
                <div class="quicktime-progress-container">
                    <div class="quicktime-progress-bar" id="progress-bar-${windowId}">
                        <div class="quicktime-progress-fill" id="progress-fill-${windowId}"></div>
                        <div class="quicktime-progress-handle" id="progress-handle-${windowId}"></div>
                    </div>
                    <div class="quicktime-time">
                        <span class="quicktime-current-time" id="current-time-${windowId}">0:00</span>
                        <span class="quicktime-duration" id="duration-${windowId}">0:00</span>
                    </div>
                </div>
                
                <!-- Controls Bar -->
                <div class="quicktime-controls">
                    <div class="quicktime-controls-left">
                        <button class="quicktime-btn rewind" id="rewind-btn-${windowId}" title="Rewind">
                            <span>◀◀</span>
                        </button>
                        <button class="quicktime-btn play-pause" id="play-pause-btn-${windowId}" title="Play">
                            <span class="play-icon">▶</span>
                            <span class="pause-icon" style="display: none;">⏸</span>
                        </button>
                        <button class="quicktime-btn stop" id="stop-btn-${windowId}" title="Stop">
                            <span>■</span>
                        </button>
                        <button class="quicktime-btn fast-forward" id="fast-forward-btn-${windowId}" title="Fast Forward">
                            <span>▶▶</span>
                        </button>
                    </div>
                    <div class="quicktime-controls-right">
                        <div class="quicktime-volume-container">
                            <span class="quicktime-volume-icon">🔊</span>
                            <input type="range" class="quicktime-volume-slider" id="volume-slider-${windowId}" 
                                   min="0" max="100" value="100" title="Volume">
                        </div>
                    </div>
                </div>
            </div>
            <audio id="audio-${windowId}" preload="auto">
                <source src="${audioPath}" type="audio/mpeg">
                Your browser does not support the audio element.
            </audio>
        `;

        return container;
    }

    /**
     * Initialize audio and event listeners
     */
    initAudio(windowId) {
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (!audioElement) return;

        this.audio = audioElement;
        this.audio.volume = this.volume;

        // Get UI elements
        const playPauseBtn = document.getElementById(`play-pause-btn-${windowId}`);
        const stopBtn = document.getElementById(`stop-btn-${windowId}`);
        const rewindBtn = document.getElementById(`rewind-btn-${windowId}`);
        const fastForwardBtn = document.getElementById(`fast-forward-btn-${windowId}`);
        const volumeSlider = document.getElementById(`volume-slider-${windowId}`);
        const progressBar = document.getElementById(`progress-bar-${windowId}`);
        const progressFill = document.getElementById(`progress-fill-${windowId}`);
        const progressHandle = document.getElementById(`progress-handle-${windowId}`);
        const currentTimeDisplay = document.getElementById(`current-time-${windowId}`);
        const durationDisplay = document.getElementById(`duration-${windowId}`);

        // Play/Pause button
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => this.togglePlayback(windowId));
        }

        // Stop button
        if (stopBtn) {
            stopBtn.addEventListener('click', () => this.stop(windowId));
        }

        // Rewind button
        if (rewindBtn) {
            rewindBtn.addEventListener('click', () => this.rewind(windowId));
        }

        // Fast forward button
        if (fastForwardBtn) {
            fastForwardBtn.addEventListener('click', () => this.fastForward(windowId));
        }

        // Volume slider
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.setVolume(parseFloat(e.target.value) / 100, windowId);
            });
        }

        // Progress bar click/drag
        if (progressBar) {
            let isDragging = false;
            
            progressBar.addEventListener('mousedown', (e) => {
                isDragging = true;
                this.seekTo(e, windowId, progressBar);
            });

            document.addEventListener('mousemove', (e) => {
                if (isDragging) {
                    this.seekTo(e, windowId, progressBar);
                }
            });

            document.addEventListener('mouseup', () => {
                isDragging = false;
            });
        }

        // Audio event listeners
        audioElement.addEventListener('loadedmetadata', () => {
            this.duration = audioElement.duration;
            if (durationDisplay) {
                durationDisplay.textContent = this.formatTime(this.duration);
            }
            // Update progress bar when metadata is loaded
            this.updateProgress(windowId);
        });

        audioElement.addEventListener('canplay', () => {
            // Audio is ready to play
            this.updateProgress(windowId);
        });

        audioElement.addEventListener('timeupdate', () => {
            this.currentTime = audioElement.currentTime;
            this.updateProgress(windowId);
        });

        audioElement.addEventListener('play', () => {
            this.isPlaying = true;
            this.updatePlayPauseButton(windowId, true);
        });

        audioElement.addEventListener('pause', () => {
            this.isPlaying = false;
            this.updatePlayPauseButton(windowId, false);
        });

        audioElement.addEventListener('ended', () => {
            this.isPlaying = false;
            this.updatePlayPauseButton(windowId, false);
            this.currentTime = 0;
            this.updateProgress(windowId);
        });

        audioElement.addEventListener('error', (e) => {
            console.error('Audio error:', e);
            // Show error message in UI
            const infoDiv = document.querySelector(`[data-window-id="${windowId}"] .quicktime-info`);
            if (infoDiv) {
                infoDiv.innerHTML = '<div style="color: #cc0000; font-size: 11px;">Error loading audio file. Please ensure Evanescence-BringMeToLife.mp3 is in assets/audio/</div>';
            }
        });
    }

    /**
     * Toggle play/pause
     */
    togglePlayback(windowId) {
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (!audioElement) return;

        if (audioElement.paused) {
            audioElement.play().catch(err => {
                console.error('Playback error:', err);
            });
        } else {
            audioElement.pause();
        }
    }

    /**
     * Stop playback
     */
    stop(windowId) {
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (!audioElement) return;

        audioElement.pause();
        audioElement.currentTime = 0;
        this.isPlaying = false;
        this.currentTime = 0;
        this.updatePlayPauseButton(windowId, false);
        this.updateProgress(windowId);
    }

    /**
     * Rewind (skip backward 10 seconds)
     */
    rewind(windowId) {
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (!audioElement) return;

        audioElement.currentTime = Math.max(0, audioElement.currentTime - 10);
    }

    /**
     * Fast forward (skip forward 10 seconds)
     */
    fastForward(windowId) {
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (!audioElement) return;

        if (audioElement.duration && isFinite(audioElement.duration)) {
            audioElement.currentTime = Math.min(audioElement.duration, audioElement.currentTime + 10);
        } else {
            // If duration not loaded yet, just add 10 seconds
            audioElement.currentTime = audioElement.currentTime + 10;
        }
    }

    /**
     * Set volume
     */
    setVolume(volume, windowId) {
        this.volume = volume;
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (audioElement) {
            audioElement.volume = volume;
        }
    }

    /**
     * Seek to position
     */
    seekTo(e, windowId, progressBar) {
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (!audioElement || !progressBar) return;

        const rect = progressBar.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percent = Math.max(0, Math.min(1, x / rect.width));
        
        if (audioElement.duration && isFinite(audioElement.duration) && audioElement.duration > 0) {
            audioElement.currentTime = percent * audioElement.duration;
        }
    }

    /**
     * Update progress bar and time display
     */
    updateProgress(windowId) {
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (!audioElement) return;

        const progressFill = document.getElementById(`progress-fill-${windowId}`);
        const progressHandle = document.getElementById(`progress-handle-${windowId}`);
        const currentTimeDisplay = document.getElementById(`current-time-${windowId}`);

        if (audioElement.duration && isFinite(audioElement.duration) && audioElement.duration > 0) {
            const percent = Math.max(0, Math.min(1, audioElement.currentTime / audioElement.duration));
            
            if (progressFill) {
                progressFill.style.width = `${percent * 100}%`;
            }
            
            if (progressHandle) {
                progressHandle.style.left = `${percent * 100}%`;
            }
        }

        if (currentTimeDisplay) {
            currentTimeDisplay.textContent = this.formatTime(audioElement.currentTime);
        }
    }

    /**
     * Update play/pause button appearance
     */
    updatePlayPauseButton(windowId, isPlaying) {
        const playIcon = document.querySelector(`#play-pause-btn-${windowId} .play-icon`);
        const pauseIcon = document.querySelector(`#play-pause-btn-${windowId} .pause-icon`);
        
        if (isPlaying) {
            if (playIcon) playIcon.style.display = 'none';
            if (pauseIcon) pauseIcon.style.display = 'inline';
        } else {
            if (playIcon) playIcon.style.display = 'inline';
            if (pauseIcon) pauseIcon.style.display = 'none';
        }
    }

    /**
     * Format time as MM:SS
     */
    formatTime(seconds) {
        if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
        
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Cleanup when window is closed
     */
    cleanup(windowId) {
        const audioElement = document.getElementById(`audio-${windowId}`);
        if (audioElement) {
            audioElement.pause();
            audioElement.src = '';
            audioElement.load();
        }
        
        // Clear active window tracking if this was the active window
        if (this.activeWindowId === windowId) {
            this.activeWindowId = null;
        }
    }
}

// Create global instance
window.quickTimePlayer = new QuickTimePlayer();

