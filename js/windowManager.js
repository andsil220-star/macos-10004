/**
 * Mac OS X 10.0.4 Window Manager
 * Handles window creation, dragging, resizing, and z-index management
 */

class WindowManager {
    constructor() {
        this.windows = new Map();
        this.activeWindow = null;
        this.highestZIndex = 100;
        this.container = document.getElementById('windows-container');
        
        // Drag state
        this.isDragging = false;
        this.dragTarget = null;
        this.dragOffset = { x: 0, y: 0 };
        
        // Resize state
        this.isResizing = false;
        this.resizeTarget = null;
        this.resizeDirection = '';
        this.resizeStart = { x: 0, y: 0, width: 0, height: 0, left: 0, top: 0 };
        
        this.initEventListeners();
    }

    initEventListeners() {
        // Global mouse events for dragging and resizing
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        
        // Click outside to deselect
        document.getElementById('desktop-area').addEventListener('mousedown', (e) => {
            if (e.target.id === 'desktop-area' || e.target.id === 'desktop-icons') {
                this.deactivateAll();
            }
        });
    }

    /**
     * Create a new window
     */
    createWindow(options) {
        const {
            id,
            title = 'Untitled',
            width = 500,
            height = 400,
            x = 100,
            y = 100,
            resizable = true,
            content = '',
            app = 'finder',
            onClose = null,
            onMinimize = null
        } = options;

        // Check if window already exists
        if (this.windows.has(id)) {
            this.activateWindow(id);
            return this.windows.get(id);
        }

        // Create window element
        const windowEl = document.createElement('div');
        windowEl.className = 'window';
        windowEl.dataset.windowId = id;
        windowEl.dataset.app = app;
        windowEl.style.width = `${width}px`;
        // FIX: Support 'auto' height for windows that compute height from content
        if (height === 'auto') {
            windowEl.style.height = 'auto';
        } else {
            windowEl.style.height = `${height}px`;
        }
        windowEl.style.left = `${x}px`;
        windowEl.style.top = `${y}px`;

        // Title bar
        const titlebar = document.createElement('div');
        titlebar.className = 'window-titlebar';
        
        // Traffic light buttons
        const controls = document.createElement('div');
        controls.className = 'window-controls';
        
        const closeBtn = document.createElement('button');
        closeBtn.className = 'window-button close';
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeWindow(id);
            if (onClose) onClose();
        });
        
        const minimizeBtn = document.createElement('button');
        minimizeBtn.className = 'window-button minimize';
        minimizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.minimizeWindow(id);
            if (onMinimize) onMinimize();
        });
        
        const zoomBtn = document.createElement('button');
        zoomBtn.className = 'window-button zoom';
        zoomBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            // Disable zoom for Calculator windows
            if (app !== 'Calculator') {
                this.zoomWindow(id);
            }
        });
        
        controls.appendChild(closeBtn);
        controls.appendChild(minimizeBtn);
        controls.appendChild(zoomBtn);
        
        const titleText = document.createElement('div');
        titleText.className = 'window-title';
        titleText.textContent = title;
        
        titlebar.appendChild(controls);
        titlebar.appendChild(titleText);
        
        // Content area
        const contentArea = document.createElement('div');
        contentArea.className = 'window-content';
        if (typeof content === 'string') {
            contentArea.innerHTML = content;
        } else if (content instanceof HTMLElement) {
            contentArea.appendChild(content);
        }

        windowEl.appendChild(titlebar);
        windowEl.appendChild(contentArea);

        // Add resize handles if resizable
        if (resizable) {
            const directions = ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se'];
            directions.forEach(dir => {
                const handle = document.createElement('div');
                handle.className = `window-resize-handle ${dir}`;
                handle.dataset.direction = dir;
                handle.addEventListener('mousedown', (e) => this.startResize(e, id, dir));
                windowEl.appendChild(handle);
            });
        }

        // Event listeners
        titlebar.addEventListener('mousedown', (e) => {
            if (e.target === titlebar || e.target === titleText) {
                this.startDrag(e, id);
            }
        });

        windowEl.addEventListener('mousedown', () => {
            this.activateWindow(id);
        });

        // Double-click title bar to zoom
        titlebar.addEventListener('dblclick', (e) => {
            if (e.target === titlebar || e.target === titleText) {
                // Disable zoom for Calculator windows
                if (app !== 'Calculator') {
                    this.zoomWindow(id);
                }
            }
        });

        // Add to container
        this.container.appendChild(windowEl);

        // Store window info
        const windowInfo = {
            id,
            element: windowEl,
            title,
            app,
            minimized: false,
            zoomed: false,
            previousBounds: null,
            onClose,
            onMinimize
        };
        this.windows.set(id, windowInfo);

        // Activate the new window
        this.activateWindow(id);

        return windowInfo;
    }

    /**
     * Activate a window (bring to front)
     */
    activateWindow(id) {
        const windowInfo = this.windows.get(id);
        if (!windowInfo) return;

        // Deactivate current active window
        if (this.activeWindow && this.activeWindow !== id) {
            const prevWindow = this.windows.get(this.activeWindow);
            if (prevWindow) {
                prevWindow.element.classList.remove('active');
            }
        }

        // Activate new window
        this.highestZIndex++;
        windowInfo.element.style.zIndex = this.highestZIndex;
        windowInfo.element.classList.add('active');
        this.activeWindow = id;

        // Update menu bar app name if needed
        if (window.menuBar) {
            window.menuBar.setActiveApp(windowInfo.app);
        }
    }

    /**
     * Deactivate all windows
     */
    deactivateAll() {
        this.windows.forEach((info) => {
            info.element.classList.remove('active');
        });
        this.activeWindow = null;
        
        // Reset to Finder in menu bar
        if (window.menuBar) {
            window.menuBar.setActiveApp('Finder');
        }
    }

    /**
     * Close a window
     */
    closeWindow(id) {
        const windowInfo = this.windows.get(id);
        if (!windowInfo) return;

        windowInfo.element.remove();
        this.windows.delete(id);

        if (this.activeWindow === id) {
            this.activeWindow = null;
            // Activate the topmost remaining window
            let topWindow = null;
            let topZ = 0;
            this.windows.forEach((info, windowId) => {
                const z = parseInt(info.element.style.zIndex) || 0;
                if (z > topZ) {
                    topZ = z;
                    topWindow = windowId;
                }
            });
            if (topWindow) {
                this.activateWindow(topWindow);
            }
        }
    }

    /**
     * Minimize a window
     */
    minimizeWindow(id) {
        const windowInfo = this.windows.get(id);
        if (!windowInfo) return;

        windowInfo.minimized = true;
        windowInfo.element.style.display = 'none';

        // Add to dock with app information
        if (window.dock) {
            window.dock.addMinimizedWindow(id, windowInfo.title, windowInfo.app);
        }

        // Activate next window
        if (this.activeWindow === id) {
            this.activeWindow = null;
        }
    }

    /**
     * Restore a minimized window
     */
    restoreWindow(id) {
        const windowInfo = this.windows.get(id);
        if (!windowInfo) return;

        windowInfo.minimized = false;
        windowInfo.element.style.display = '';
        this.activateWindow(id);

        // Remove from dock minimized area
        if (window.dock) {
            window.dock.removeMinimizedWindow(id);
        }
    }

    /**
     * Zoom window (maximize/restore)
     */
    zoomWindow(id) {
        const windowInfo = this.windows.get(id);
        if (!windowInfo) return;

        const el = windowInfo.element;
        const desktopArea = document.getElementById('desktop-area');
        const rect = desktopArea.getBoundingClientRect();

        if (windowInfo.zoomed) {
            // Restore previous size
            if (windowInfo.previousBounds) {
                el.style.left = `${windowInfo.previousBounds.left}px`;
                el.style.top = `${windowInfo.previousBounds.top}px`;
                el.style.width = `${windowInfo.previousBounds.width}px`;
                el.style.height = `${windowInfo.previousBounds.height}px`;
            }
            windowInfo.zoomed = false;
        } else {
            // Save current bounds
            windowInfo.previousBounds = {
                left: el.offsetLeft,
                top: el.offsetTop,
                width: el.offsetWidth,
                height: el.offsetHeight
            };
            // Maximize
            el.style.left = '0px';
            el.style.top = '0px';
            el.style.width = `${rect.width}px`;
            el.style.height = `${rect.height}px`;
            windowInfo.zoomed = true;
        }
    }

    /**
     * Update window title
     */
    setWindowTitle(id, title) {
        const windowInfo = this.windows.get(id);
        if (!windowInfo) return;

        windowInfo.title = title;
        const titleEl = windowInfo.element.querySelector('.window-title');
        if (titleEl) {
            titleEl.textContent = title;
        }
    }

    /**
     * Start dragging a window
     */
    startDrag(e, id) {
        const windowInfo = this.windows.get(id);
        if (!windowInfo || windowInfo.zoomed) return;

        this.isDragging = true;
        this.dragTarget = id;
        this.dragOffset = {
            x: e.clientX - windowInfo.element.offsetLeft,
            y: e.clientY - windowInfo.element.offsetTop
        };

        document.body.style.cursor = 'grabbing';
        e.preventDefault();
    }

    /**
     * Start resizing a window
     */
    startResize(e, id, direction) {
        const windowInfo = this.windows.get(id);
        if (!windowInfo) return;

        this.isResizing = true;
        this.resizeTarget = id;
        this.resizeDirection = direction;
        this.resizeStart = {
            x: e.clientX,
            y: e.clientY,
            width: windowInfo.element.offsetWidth,
            height: windowInfo.element.offsetHeight,
            left: windowInfo.element.offsetLeft,
            top: windowInfo.element.offsetTop
        };

        e.preventDefault();
        e.stopPropagation();
    }

    /**
     * Handle mouse movement for drag/resize
     */
    handleMouseMove(e) {
        if (this.isDragging && this.dragTarget) {
            const windowInfo = this.windows.get(this.dragTarget);
            if (!windowInfo) return;

            let newX = e.clientX - this.dragOffset.x;
            let newY = e.clientY - this.dragOffset.y;

            // Keep window in bounds
            const menubarHeight = 22;
            newY = Math.max(menubarHeight, newY);

            windowInfo.element.style.left = `${newX}px`;
            windowInfo.element.style.top = `${newY}px`;
        }

        if (this.isResizing && this.resizeTarget) {
            const windowInfo = this.windows.get(this.resizeTarget);
            if (!windowInfo) return;

            const el = windowInfo.element;
            const dx = e.clientX - this.resizeStart.x;
            const dy = e.clientY - this.resizeStart.y;

            const minWidth = 200;
            const minHeight = 100;

            const dir = this.resizeDirection;

            // Width changes
            if (dir.includes('e')) {
                el.style.width = `${Math.max(minWidth, this.resizeStart.width + dx)}px`;
            }
            if (dir.includes('w')) {
                const newWidth = Math.max(minWidth, this.resizeStart.width - dx);
                if (newWidth > minWidth) {
                    el.style.width = `${newWidth}px`;
                    el.style.left = `${this.resizeStart.left + dx}px`;
                }
            }

            // Height changes
            if (dir.includes('s')) {
                el.style.height = `${Math.max(minHeight, this.resizeStart.height + dy)}px`;
            }
            if (dir.includes('n')) {
                const newHeight = Math.max(minHeight, this.resizeStart.height - dy);
                if (newHeight > minHeight) {
                    el.style.height = `${newHeight}px`;
                    el.style.top = `${this.resizeStart.top + dy}px`;
                }
            }
        }
    }

    /**
     * Handle mouse up
     */
    handleMouseUp(e) {
        if (this.isDragging) {
            this.isDragging = false;
            this.dragTarget = null;
            document.body.style.cursor = '';
        }

        if (this.isResizing) {
            this.isResizing = false;
            this.resizeTarget = null;
            this.resizeDirection = '';
        }
    }

    /**
     * Get active window
     */
    getActiveWindow() {
        if (!this.activeWindow) return null;
        return this.windows.get(this.activeWindow);
    }

    /**
     * Get all windows
     */
    getAllWindows() {
        return Array.from(this.windows.values());
    }
}

// Create global instance
window.windowManager = new WindowManager();

