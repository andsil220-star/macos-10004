/**
 * Mac OS X 10.0.4 Menu Bar
 * Handles the Apple menu bar with dropdown menus
 */

class MenuBar {
    constructor() {
        this.menubar = document.getElementById('menubar');
        this.activeMenu = null;
        this.currentApp = 'Finder';
        this.systemVolume = 100; // System volume (0-100)
        this.volumePopup = null;
        
        this.initEventListeners();
        this.initClock();
        this.initVolumeControl();
    }

    initEventListeners() {
        // Menu items
        const menuItems = this.menubar.querySelectorAll('.menu-item');
        
        menuItems.forEach(item => {
            item.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                this.toggleMenu(item);
            });

            item.addEventListener('mouseenter', () => {
                if (this.activeMenu && this.activeMenu !== item) {
                    this.closeAllMenus();
                    this.openMenu(item);
                }
            });
        });

        // Menu options
        const menuOptions = this.menubar.querySelectorAll('.menu-option');
        menuOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                if (!option.classList.contains('disabled')) {
                    this.handleMenuAction(option.dataset.action);
                    this.closeAllMenus();
                }
            });
        });

        // Click outside to close menus
        document.addEventListener('mousedown', (e) => {
            if (!this.menubar.contains(e.target)) {
                this.closeAllMenus();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcut(e);
        });
    }

    /**
     * Initialize volume control
     */
    initVolumeControl() {
        const volumeIcon = document.getElementById('volume-icon');
        if (!volumeIcon) return;

        // Make icon clickable
        volumeIcon.style.cursor = 'pointer';
        volumeIcon.title = 'Volume';

        volumeIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleVolumePopup(volumeIcon);
        });

        // Close volume popup when clicking outside
        document.addEventListener('click', (e) => {
            if (this.volumePopup && !this.volumePopup.contains(e.target) && e.target !== volumeIcon) {
                this.closeVolumePopup();
            }
        });
    }

    /**
     * Toggle volume popup
     */
    toggleVolumePopup(icon) {
        if (this.volumePopup && this.volumePopup.parentElement) {
            this.closeVolumePopup();
            return;
        }

        this.showVolumePopup(icon);
    }

    /**
     * Show volume popup
     */
    showVolumePopup(icon) {
        const popup = document.createElement('div');
        popup.className = 'volume-popup';
        popup.innerHTML = `
            <div class="volume-popup-content">
                <div class="volume-icon-display">
                    <span class="volume-icon-large" id="volume-icon-large">🔊</span>
                </div>
                <div class="volume-slider-container">
                    <input type="range" class="volume-slider" id="menubar-volume-slider" 
                           min="0" max="100" value="${this.systemVolume}" 
                           title="Volume">
                    <div class="volume-value">${this.systemVolume}%</div>
                </div>
            </div>
        `;

        const iconRect = icon.getBoundingClientRect();
        popup.style.position = 'fixed';
        popup.style.top = `${iconRect.bottom + 4}px`;
        popup.style.right = `${window.innerWidth - iconRect.right}px`;

        document.body.appendChild(popup);
        this.volumePopup = popup;

        // Initialize slider
        const slider = popup.querySelector('#menubar-volume-slider');
        if (slider) {
            slider.addEventListener('input', (e) => {
                this.setSystemVolume(parseInt(e.target.value));
            });
        }

        // Update icon based on volume
        this.updateVolumeIcon();
    }

    /**
     * Close volume popup
     */
    closeVolumePopup() {
        if (this.volumePopup) {
            this.volumePopup.remove();
            this.volumePopup = null;
        }
    }

    /**
     * Set system volume
     */
    setSystemVolume(volume) {
        this.systemVolume = Math.max(0, Math.min(100, volume));
        
        // Update slider if popup is open
        if (this.volumePopup) {
            const slider = this.volumePopup.querySelector('#menubar-volume-slider');
            const valueDisplay = this.volumePopup.querySelector('.volume-value');
            const iconLarge = this.volumePopup.querySelector('#volume-icon-large');
            
            if (slider) slider.value = this.systemVolume;
            if (valueDisplay) valueDisplay.textContent = `${this.systemVolume}%`;
            if (iconLarge) {
                iconLarge.textContent = this.getVolumeIcon(this.systemVolume);
            }
        }

        // Update menubar icon
        this.updateVolumeIcon();

        // Apply volume to all audio elements (like QuickTime Player)
        document.querySelectorAll('audio').forEach(audio => {
            audio.volume = this.systemVolume / 100;
        });
    }

    /**
     * Update volume icon in menubar
     */
    updateVolumeIcon() {
        const volumeIcon = document.getElementById('volume-icon');
        if (!volumeIcon) return;

        const iconSvg = this.getVolumeIconSvg(this.systemVolume);
        volumeIcon.style.backgroundImage = `url('data:image/svg+xml;utf8,${encodeURIComponent(iconSvg)}')`;
    }

    /**
     * Get volume icon emoji based on volume level
     */
    getVolumeIcon(volume) {
        if (volume === 0) return '🔇';
        if (volume < 33) return '🔈';
        if (volume < 66) return '🔉';
        return '🔊';
    }

    /**
     * Get volume icon SVG based on volume level
     */
    getVolumeIconSvg(volume) {
        if (volume === 0) {
            return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="%23000" d="M8 2L4 6H1v4h3l4 4V2zM13 3l-2 2-2-2-1 1 2 2-2 2 1 1 2-2 2 2 1-1-2-2 2-2z"/></svg>';
        } else if (volume < 33) {
            return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="%23000" d="M8 2L4 6H1v4h3l4 4V2z"/></svg>';
        } else if (volume < 66) {
            return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="%23000" d="M8 2L4 6H1v4h3l4 4V2zM11 5.5v5c1.2-.7 2-2 2-2.5s-.8-1.8-2-2.5z"/></svg>';
        } else {
            return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="%23000" d="M8 2L4 6H1v4h3l4 4V2zM11 5.5v5c1.2-.7 2-2 2-2.5s-.8-1.8-2-2.5zM13 3.5c2.2 1.3 3.5 3.5 3.5 4.5s-1.3 3.2-3.5 4.5l-1-1.5c1.5-.8 2.5-2 2.5-3s-1-2.2-2.5-3l1-1.5z"/></svg>';
        }
    }

    /**
     * Initialize the clock
     */
    initClock() {
        const clock = document.getElementById('menubar-clock');
        
        const updateClock = () => {
            const now = new Date();
            const options = {
                weekday: 'short',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            };
            clock.textContent = now.toLocaleString('en-US', options);
        };

        updateClock();
        setInterval(updateClock, 1000);
    }

    /**
     * Toggle a menu open/closed
     */
    toggleMenu(menuItem) {
        if (menuItem.classList.contains('active')) {
            this.closeAllMenus();
        } else {
            this.closeAllMenus();
            this.openMenu(menuItem);
        }
    }

    /**
     * Open a menu
     */
    openMenu(menuItem) {
        menuItem.classList.add('active');
        this.activeMenu = menuItem;
    }

    /**
     * Close all menus
     */
    closeAllMenus() {
        const menuItems = this.menubar.querySelectorAll('.menu-item');
        menuItems.forEach(item => item.classList.remove('active'));
        this.activeMenu = null;
    }

    /**
     * Set the active application name in the menu bar
     */
    setActiveApp(appName) {
        this.currentApp = appName;
        const appMenuElement = this.menubar.querySelector('.app-menu');
        const appMenu = this.menubar.querySelector('.app-menu .menu-title');
        if (appMenu) {
            // Hide app menu for Calculator, keep it clean with just window handlers
            if (appName === 'Calculator') {
                if (appMenuElement) {
                    appMenuElement.style.display = 'none';
                }
            } else {
                if (appMenuElement) {
                    appMenuElement.style.display = '';
                }
                appMenu.textContent = appName;
            }
        }
    }

    /**
     * Handle menu actions
     */
    handleMenuAction(action) {
        switch (action) {
            case 'about':
                this.showAboutMac();
                break;
            case 'about-finder':
                this.showAboutFinder();
                break;
            case 'new-finder-window':
                if (window.finder) {
                    window.finder.openNewWindow();
                }
                break;
            case 'new-folder':
                if (window.finder) {
                    window.finder.createNewFolder();
                }
                break;
            case 'close-window':
                if (window.windowManager) {
                    const active = window.windowManager.getActiveWindow();
                    if (active) {
                        window.windowManager.closeWindow(active.id);
                    }
                }
                break;
            case 'empty-trash':
                this.emptyTrash();
                break;
            case 'system-prefs':
                if (window.apps) {
                    window.apps.launchApp('System Preferences');
                }
                break;
            case 'home':
                if (window.finder) {
                    window.finder.navigateTo(window.fileSystem.getSpecialPath('home'));
                }
                break;
            case 'desktop':
                if (window.finder) {
                    window.finder.navigateTo(window.fileSystem.getSpecialPath('desktop'));
                }
                break;
            case 'applications':
                if (window.finder) {
                    window.finder.navigateTo(window.fileSystem.getSpecialPath('applications'));
                }
                break;
            case 'computer':
                if (window.finder) {
                    window.finder.navigateTo('/');
                }
                break;
            case 'minimize':
                if (window.windowManager) {
                    const active = window.windowManager.getActiveWindow();
                    if (active) {
                        window.windowManager.minimizeWindow(active.id);
                    }
                }
                break;
            case 'shutdown':
                this.showAlert('Shut Down', 'Are you sure you want to shut down your computer?', () => {
                    document.body.innerHTML = '<div style="position:fixed;top:0;left:0;right:0;bottom:0;background:#000;display:flex;align-items:center;justify-content:center;color:#fff;font-family:sans-serif;font-size:24px;">It is now safe to turn off your computer.</div>';
                });
                break;
            case 'restart':
                this.showAlert('Restart', 'Are you sure you want to restart your computer?', () => {
                    location.reload();
                });
                break;
            case 'force-quit':
                this.showForceQuit();
                break;
            default:
                console.log('Menu action:', action);
        }
    }

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcut(e) {
        // Only handle if Command key is pressed
        if (!e.metaKey && !e.ctrlKey) return;

        switch (e.key.toLowerCase()) {
            case 'n':
                if (e.shiftKey) {
                    // Cmd+Shift+N = New Folder
                    e.preventDefault();
                    this.handleMenuAction('new-folder');
                } else {
                    // Cmd+N = New Finder Window
                    e.preventDefault();
                    this.handleMenuAction('new-finder-window');
                }
                break;
            case 'w':
                // Cmd+W = Close Window
                e.preventDefault();
                this.handleMenuAction('close-window');
                break;
            case 'm':
                // Cmd+M = Minimize
                e.preventDefault();
                this.handleMenuAction('minimize');
                break;
            case 'h':
                if (e.shiftKey) {
                    // Cmd+Shift+H = Home
                    e.preventDefault();
                    this.handleMenuAction('home');
                }
                break;
        }
    }

    /**
     * Show About This Mac dialog
     */
    showAboutMac() {
        const template = document.getElementById('about-mac-template');
        const content = template.content.cloneNode(true);
        const windowEl = content.querySelector('.window');
        
        // Create as a window
        window.windowManager.createWindow({
            id: 'about-mac',
            title: 'About This Mac',
            width: 300,
            height: 280,
            x: (window.innerWidth - 300) / 2,
            y: 100,
            resizable: false,
            content: windowEl.querySelector('.window-content').innerHTML,
            app: 'Finder'
        });
    }

    /**
     * Show About Finder dialog
     */
    showAboutFinder() {
        const content = `
            <div style="padding: 20px; text-align: center; background: white;">
                <div class="icon-finder" style="width: 64px; height: 64px; margin: 0 auto 16px;"></div>
                <h2 style="margin: 0 0 8px;">Finder</h2>
                <p style="color: #666; font-size: 11px;">Version 10.0.4</p>
                <p style="color: #999; font-size: 10px; margin-top: 16px;">© 2001 Apple Computer, Inc.</p>
            </div>
        `;
        
        window.windowManager.createWindow({
            id: 'about-finder',
            title: 'About Finder',
            width: 240,
            height: 200,
            x: (window.innerWidth - 240) / 2,
            y: 120,
            resizable: false,
            content: content,
            app: 'Finder'
        });
    }

    /**
     * Empty Trash
     */
    emptyTrash() {
        if (window.fileSystem.isTrashEmpty()) {
            this.showAlert('Trash', 'The Trash is already empty.', null, false);
            return;
        }

        this.showAlert(
            'Empty Trash',
            'Are you sure you want to permanently erase the items in the Trash?',
            () => {
                window.fileSystem.emptyTrash();
                if (window.desktopIcons) {
                    window.desktopIcons.updateTrashIcon();
                }
            }
        );
    }

    /**
     * Show Force Quit dialog
     */
    showForceQuit() {
        const apps = ['Finder'];
        const windows = window.windowManager.getAllWindows();
        windows.forEach(w => {
            if (!apps.includes(w.app)) {
                apps.push(w.app);
            }
        });

        const content = `
            <div style="padding: 16px; background: white;">
                <p style="margin-bottom: 12px;">If an application doesn't respond for a while, select its name and click Force Quit.</p>
                <div style="border: 1px solid #999; background: #fff; height: 100px; overflow-y: auto; margin-bottom: 12px;">
                    ${apps.map(app => `<div style="padding: 4px 8px; cursor: default;">${app}</div>`).join('')}
                </div>
                <div style="text-align: center;">
                    <button class="aqua-button" onclick="window.windowManager.closeWindow('force-quit')">Cancel</button>
                </div>
            </div>
        `;

        window.windowManager.createWindow({
            id: 'force-quit',
            title: 'Force Quit Applications',
            width: 300,
            height: 220,
            x: (window.innerWidth - 300) / 2,
            y: 100,
            resizable: false,
            content: content,
            app: 'Finder'
        });
    }

    /**
     * Show an alert dialog
     */
    showAlert(title, message, onConfirm, showCancel = true) {
        const overlay = document.createElement('div');
        overlay.className = 'alert-overlay';
        
        overlay.innerHTML = `
            <div class="alert-dialog">
                <div class="alert-icon"></div>
                <div class="alert-content">
                    <h2 class="alert-title">${title}</h2>
                    <p class="alert-message">${message}</p>
                </div>
                <div class="alert-buttons">
                    ${showCancel ? '<button class="aqua-button cancel">Cancel</button>' : ''}
                    <button class="aqua-button primary default">OK</button>
                </div>
            </div>
        `;

        const closeAlert = () => {
            overlay.remove();
        };

        const okButton = overlay.querySelector('.aqua-button.primary');
        okButton.addEventListener('click', () => {
            closeAlert();
            if (onConfirm) onConfirm();
        });

        const cancelButton = overlay.querySelector('.aqua-button.cancel');
        if (cancelButton) {
            cancelButton.addEventListener('click', closeAlert);
        }

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeAlert();
            }
        });

        document.body.appendChild(overlay);
    }
}

// Create global instance
window.menuBar = new MenuBar();

