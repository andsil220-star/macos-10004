/**
 * Mac OS X 10.0.4 Dock
 * Handles the dock bar with magnification and app launching
 */

class Dock {
    constructor() {
        this.dockApps = document.getElementById('dock-apps');
        this.dockDocuments = document.getElementById('dock-documents');
        this.dockContainer = document.querySelector('.dock-container');
        
        this.runningApps = new Set(['Finder']);
        this.minimizedWindows = new Map();
        
        // Icon path mapping for image files
        this.iconPaths = {
            'finder': 'assets/icons/finder-icon.png',
            'ie': 'assets/icons/explorer-icon.png',
            'quicktime': 'assets/icons/player-icon.png',
            'textedit': 'assets/icons/texteditor-icon.png',
            'trash': 'assets/icons/trash-icon.png',
            'calculator': 'assets/icons/calculator-icon.png'
        };
        
        // Map app names to icon IDs
        this.appNameToIconId = {
            'Finder': 'finder',
            'Internet Explorer': 'ie',
            'QuickTime Player': 'quicktime',
            'TextEdit': 'textedit',
            'Calculator': 'calculator',
            'System Preferences': 'sysprefs',
            'Terminal': 'terminal',
            'Mail': 'mail',
            'iTunes': 'itunes'
        };
        
        this.initDockItems();
        this.initEventListeners();
    }

    /**
     * Initialize dock items
     */
    initDockItems() {
        const apps = [
            { id: 'finder', name: 'Finder', icon: 'finder', running: true },
            { id: 'ie', name: 'Internet Explorer', icon: 'ie' },
            { id: 'quicktime', name: 'QuickTime Player', icon: 'quicktime' },
            { id: 'textedit', name: 'TextEdit', icon: 'textedit' },
            { id: 'calculator', name: 'Calculator', icon: 'calculator' }
        ];

        apps.forEach(app => {
            const item = this.createDockItem(app);
            this.dockApps.appendChild(item);
        });

        // Add trash to documents section
        const trashItem = this.createDockItem({
            id: 'trash',
            name: 'Trash',
            icon: 'trash',
            isTrash: true
        });
        this.dockDocuments.appendChild(trashItem);
    }

    /**
     * Create a dock item element
     */
    createDockItem(app) {
        const item = document.createElement('div');
        item.className = 'dock-item';
        item.dataset.app = app.id;
        
        if (app.running || this.runningApps.has(app.name)) {
            item.classList.add('running');
        }

        const icon = document.createElement('div');
        icon.className = 'dock-icon';
        
        // Use image file if available, otherwise use CSS placeholder
        if (this.iconPaths[app.icon]) {
            const iconImage = document.createElement('img');
            iconImage.src = this.iconPaths[app.icon];
            iconImage.alt = app.name;
            icon.appendChild(iconImage);
        } else {
            // Fallback to CSS placeholder for icons without image files (e.g., Terminal)
            const iconPlaceholder = document.createElement('div');
            iconPlaceholder.className = `icon-placeholder icon-${app.icon} icon-app`;
            icon.appendChild(iconPlaceholder);
        }

        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = app.name;

        item.appendChild(icon);
        item.appendChild(tooltip);

        // Click handler
        item.addEventListener('click', () => {
            if (app.isTrash) {
                this.openTrash();
            } else {
                this.launchApp(app.name, app.id);
            }
        });

        // Double-click handler for apps
        item.addEventListener('dblclick', () => {
            if (!app.isTrash) {
                this.launchApp(app.name, app.id, true);
            }
        });

        return item;
    }

    /**
     * Initialize event listeners
     */
    initEventListeners() {
        // Magnification effect
        this.dockApps.addEventListener('mousemove', (e) => this.handleMagnification(e));
        this.dockApps.addEventListener('mouseleave', () => this.resetMagnification());
        
        this.dockDocuments.addEventListener('mousemove', (e) => this.handleMagnification(e));
        this.dockDocuments.addEventListener('mouseleave', () => this.resetMagnification());
    }

    /**
     * Handle magnification effect
     */
    handleMagnification(e) {
        const items = this.dockContainer.querySelectorAll('.dock-item');
        
        items.forEach(item => {
            const rect = item.getBoundingClientRect();
            const itemCenter = rect.left + rect.width / 2;
            const distance = Math.abs(e.clientX - itemCenter);
            
            // Remove neighbor classes
            item.classList.remove('neighbor-1', 'neighbor-2');
            
            // Calculate scale based on distance
            const maxDistance = 100;
            if (distance < maxDistance) {
                const scale = 1 + (1 - distance / maxDistance) * 0.3;
                item.style.transform = `scale(${scale})`;
            } else {
                item.style.transform = '';
            }
        });
    }

    /**
     * Reset magnification
     */
    resetMagnification() {
        const items = this.dockContainer.querySelectorAll('.dock-item');
        items.forEach(item => {
            item.style.transform = '';
            item.classList.remove('neighbor-1', 'neighbor-2');
        });
    }

    /**
     * Launch an application
     */
    launchApp(appName, appId, forceNew = false) {
        // Add bounce animation
        const item = this.dockApps.querySelector(`[data-app="${appId}"]`);
        if (item && !item.classList.contains('running')) {
            item.classList.add('bouncing');
            setTimeout(() => {
                item.classList.remove('bouncing');
                item.classList.add('running');
            }, 1800);
        }

        // Mark as running
        this.runningApps.add(appName);

        // Launch via apps manager
        if (window.apps) {
            window.apps.launchApp(appName, forceNew);
        }
    }

    /**
     * Open Trash folder
     */
    openTrash() {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ee5694fc-1186-45e0-9024-e7c245857224',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'dock.js:openTrash',message:'dock openTrash called',data:{},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        if (window.finder) {
            window.finder.openTrash();
        }
    }

    /**
     * Add a minimized window to the dock
     */
    addMinimizedWindow(windowId, title, appName = null) {
        const item = document.createElement('div');
        item.className = 'dock-item minimized';
        item.dataset.windowId = windowId;

        const icon = document.createElement('div');
        icon.className = 'dock-minimized';
        
        // Get icon ID from app name
        const iconId = appName ? (this.appNameToIconId[appName] || null) : null;
        
        // Use app icon if available, otherwise fallback to placeholder
        if (iconId && this.iconPaths[iconId]) {
            // Use image icon
            const iconImage = document.createElement('img');
            iconImage.src = this.iconPaths[iconId];
            iconImage.alt = title;
            icon.appendChild(iconImage);
        } else if (iconId) {
            // Use CSS placeholder for apps without image files
            const iconPlaceholder = document.createElement('div');
            iconPlaceholder.className = `icon-placeholder icon-${iconId} icon-app`;
            iconPlaceholder.style.width = '100%';
            iconPlaceholder.style.height = '100%';
            icon.appendChild(iconPlaceholder);
        } else {
            // Fallback to text placeholder if no app info
            icon.innerHTML = `
                <div style="width: 100%; height: 100%; background: linear-gradient(to bottom, #d0d0d0, #a0a0a0); display: flex; align-items: center; justify-content: center; font-size: 10px; color: #333;">
                    ${title.charAt(0)}
                </div>
            `;
        }

        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = title;

        item.appendChild(icon);
        item.appendChild(tooltip);

        item.addEventListener('click', () => {
            if (window.windowManager) {
                window.windowManager.restoreWindow(windowId);
            }
        });

        // Insert before trash
        const trash = this.dockDocuments.querySelector('[data-app="trash"]');
        if (trash) {
            this.dockDocuments.insertBefore(item, trash);
        } else {
            this.dockDocuments.appendChild(item);
        }

        this.minimizedWindows.set(windowId, item);
    }

    /**
     * Remove a minimized window from the dock
     */
    removeMinimizedWindow(windowId) {
        const item = this.minimizedWindows.get(windowId);
        if (item) {
            item.remove();
            this.minimizedWindows.delete(windowId);
        }
    }

    /**
     * Update running state for an app
     */
    setAppRunning(appId, running) {
        const item = this.dockApps.querySelector(`[data-app="${appId}"]`);
        if (item) {
            if (running) {
                item.classList.add('running');
            } else {
                item.classList.remove('running');
            }
        }
    }

    /**
     * Update trash icon (empty/full)
     */
    updateTrashIcon() {
        const trashItem = this.dockDocuments.querySelector('[data-app="trash"]');
        if (trashItem) {
            const icon = trashItem.querySelector('.dock-icon');
            if (icon) {
                if (window.fileSystem.isTrashEmpty()) {
                    icon.classList.remove('full');
                    icon.classList.add('empty');
                } else {
                    icon.classList.remove('empty');
                    icon.classList.add('full');
                }
            }
        }
    }
}

// Create global instance after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.dock = new Dock();
});

