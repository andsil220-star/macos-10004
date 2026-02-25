/**
 * Mac OS X 10.0.4 Finder Application
 * File browser with column view
 */

class Finder {
    constructor() {
        this.windowCounter = 0;
        this.activeWindowId = null;
        this.windowPaths = new Map(); // windowId -> current path
        this.windowHistory = new Map(); // windowId -> { back: [], forward: [] }
        this.windowViewModes = new Map(); // windowId -> 'column' | 'grid'
    }

    /**
     * Check if a path is a media folder (Photos, Music, or Trash)
     */
    isMediaFolder(path) {
        const desktopPath = window.fileSystem.getSpecialPath('desktop');
        const trashPath = window.fileSystem.getSpecialPath('trash');
        return path === `${desktopPath}/Photos` || 
               path === `${desktopPath}/Music` || 
               path === trashPath;
    }

    /**
     * Check if a path is the Trash folder
     */
    isTrashFolder(path) {
        return path === window.fileSystem.getSpecialPath('trash');
    }

    /**
     * Open the Trash folder window (singleton - reuses existing window if open)
     */
    openTrash() {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ee5694fc-1186-45e0-9024-e7c245857224',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'finder.js:openTrash',message:'openTrash called',data:{windowPathsSize:this.windowPaths.size,windowPathsEntries:Array.from(this.windowPaths.entries())},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,B,C'})}).catch(()=>{});
        // #endregion
        const trashPath = window.fileSystem.getSpecialPath('trash');
        
        // Check if a Trash window already exists
        for (const [windowId, path] of this.windowPaths.entries()) {
            if (path === trashPath && window.windowManager.windows.has(windowId)) {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/ee5694fc-1186-45e0-9024-e7c245857224',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'finder.js:openTrash',message:'existing Trash window found, activating',data:{windowId:windowId,trashPath:trashPath},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'A'})}).catch(()=>{});
                // #endregion
                window.windowManager.activateWindow(windowId);
                return;
            }
        }
        
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ee5694fc-1186-45e0-9024-e7c245857224',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'finder.js:openTrash',message:'no existing Trash window, creating new',data:{trashPath:trashPath},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        this.openNewWindow(trashPath);
    }

    /**
     * Open a new Finder window
     */
    openNewWindow(path = null) {
        const startPath = path || window.fileSystem.getSpecialPath('home');
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/ee5694fc-1186-45e0-9024-e7c245857224',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'finder.js:openNewWindow',message:'openNewWindow entry',data:{path:path,startPath:startPath,windowCounter:this.windowCounter,existingWindowPaths:Array.from(this.windowPaths.entries())},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,C'})}).catch(()=>{});
        // #endregion
        const windowId = `finder-${++this.windowCounter}`;
        
        // Check if this is a media folder (Photos or Music)
        const isMedia = this.isMediaFolder(startPath);
        
        // Create window content based on folder type
        const content = isMedia 
            ? this.createGridFinderContent(windowId) 
            : this.createFinderContent(windowId);
        
        // Create the window
        const windowInfo = window.windowManager.createWindow({
            id: windowId,
            title: this.getPathDisplayName(startPath),
            width: 600,
            height: 400,
            x: 50 + (this.windowCounter * 25),
            y: 50 + (this.windowCounter * 25),
            content: content,
            app: 'Finder',
            onClose: () => {
                this.windowPaths.delete(windowId);
                this.windowHistory.delete(windowId);
                this.windowViewModes.delete(windowId);
            }
        });

        // Initialize window state
        this.windowPaths.set(windowId, startPath);
        this.windowHistory.set(windowId, { back: [], forward: [] });
        this.windowViewModes.set(windowId, isMedia ? 'grid' : 'column');
        this.activeWindowId = windowId;

        // Load the initial path
        this.loadPath(windowId, startPath, false);

        return windowInfo;
    }

    /**
     * Create Finder window content
     */
    createFinderContent(windowId) {
        const container = document.createElement('div');
        container.className = 'finder-container';
        container.innerHTML = `
            <div class="finder-toolbar">
                <button class="toolbar-button back" data-action="back" title="Back">
                    <span style="font-size: 16px;">◀</span>
                </button>
                <button class="toolbar-button forward" data-action="forward" title="Forward">
                    <span style="font-size: 16px;">▶</span>
                </button>
                <div class="toolbar-separator"></div>
                <button class="toolbar-button view-icons" data-action="view-icons" title="Icon View">
                    <span style="font-size: 12px;">⊞</span>
                </button>
                <button class="toolbar-button view-list" data-action="view-list" title="List View">
                    <span style="font-size: 12px;">≡</span>
                </button>
                <button class="toolbar-button view-columns active" data-action="view-columns" title="Column View">
                    <span style="font-size: 12px;">⫏</span>
                </button>
                <div style="flex: 1;"></div>
                <div class="finder-search" style="display: none;">
                    <input type="text" placeholder="Search" />
                </div>
            </div>
            <div class="finder-main">
                <div class="finder-sidebar">
                    <div class="sidebar-section">
                        <div class="sidebar-item" data-path="/" data-location="computer">
                            <span class="sidebar-icon">💻</span>
                            <span class="sidebar-label">Computer</span>
                        </div>
                        <div class="sidebar-item" data-path="${window.fileSystem.homePath}" data-location="home">
                            <span class="sidebar-icon">🏠</span>
                            <span class="sidebar-label">Home</span>
                        </div>
                        <div class="sidebar-item" data-path="${window.fileSystem.homePath}/Desktop" data-location="desktop">
                            <span class="sidebar-icon">🖥️</span>
                            <span class="sidebar-label">Desktop</span>
                        </div>
                        <div class="sidebar-item" data-path="/Macintosh HD/Applications" data-location="applications">
                            <span class="sidebar-icon">📁</span>
                            <span class="sidebar-label">Applications</span>
                        </div>
                        <div class="sidebar-item" data-path="${window.fileSystem.homePath}/Documents" data-location="documents">
                            <span class="sidebar-icon">📄</span>
                            <span class="sidebar-label">Documents</span>
                        </div>
                    </div>
                </div>
                <div class="finder-content">
                    <div class="finder-columns"></div>
                </div>
            </div>
            <div class="finder-statusbar">
                <span class="item-count">0 items</span>
            </div>
        `;

        // Add event listeners
        this.initFinderEvents(container, windowId);

        return container;
    }

    /**
     * Create simplified Finder window content for media folders (grid view only)
     */
    createGridFinderContent(windowId) {
        const container = document.createElement('div');
        container.className = 'finder-container finder-grid-mode';
        container.innerHTML = `
            <div class="finder-toolbar">
                <button class="toolbar-button back" data-action="back" title="Back">
                    <span style="font-size: 16px;">◀</span>
                </button>
                <button class="toolbar-button forward" data-action="forward" title="Forward">
                    <span style="font-size: 16px;">▶</span>
                </button>
                <div style="flex: 1;"></div>
            </div>
            <div class="finder-main">
                <div class="finder-content finder-content-full">
                    <div class="finder-grid"></div>
                </div>
            </div>
            <div class="finder-statusbar">
                <span class="item-count">0 items</span>
            </div>
        `;

        // Add event listeners for toolbar buttons only
        this.initGridFinderEvents(container, windowId);

        return container;
    }

    /**
     * Initialize event listeners for grid Finder (no sidebar)
     */
    initGridFinderEvents(container, windowId) {
        // Toolbar buttons
        container.querySelectorAll('.toolbar-button').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                this.handleToolbarAction(windowId, action);
            });
        });
    }

    /**
     * Initialize Finder event listeners
     */
    initFinderEvents(container, windowId) {
        // Toolbar buttons
        container.querySelectorAll('.toolbar-button').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                this.handleToolbarAction(windowId, action);
            });
        });

        // Sidebar items
        container.querySelectorAll('.sidebar-item').forEach(item => {
            item.addEventListener('click', () => {
                const path = item.dataset.path;
                this.navigateTo(path, windowId);
            });
        });
    }

    /**
     * Handle toolbar actions
     */
    handleToolbarAction(windowId, action) {
        switch (action) {
            case 'back':
                this.goBack(windowId);
                break;
            case 'forward':
                this.goForward(windowId);
                break;
            case 'view-icons':
            case 'view-list':
            case 'view-columns':
                // View switching would go here
                break;
        }
    }

    /**
     * Navigate to a path
     */
    navigateTo(path, windowId = null) {
        const wId = windowId || this.activeWindowId;
        if (!wId) {
            // Open new window if none exists
            this.openNewWindow(path);
            return;
        }

        const currentPath = this.windowPaths.get(wId);
        if (currentPath !== path) {
            // Add current path to history
            const history = this.windowHistory.get(wId);
            if (history) {
                history.back.push(currentPath);
                history.forward = []; // Clear forward history
            }
        }

        this.loadPath(wId, path, true);
    }

    /**
     * Go back in history
     */
    goBack(windowId) {
        const history = this.windowHistory.get(windowId);
        if (!history || history.back.length === 0) return;

        const currentPath = this.windowPaths.get(windowId);
        const prevPath = history.back.pop();
        history.forward.unshift(currentPath);

        this.loadPath(windowId, prevPath, true);
    }

    /**
     * Go forward in history
     */
    goForward(windowId) {
        const history = this.windowHistory.get(windowId);
        if (!history || history.forward.length === 0) return;

        const currentPath = this.windowPaths.get(windowId);
        const nextPath = history.forward.shift();
        history.back.push(currentPath);

        this.loadPath(windowId, nextPath, true);
    }

    /**
     * Load a path into the Finder window
     */
    loadPath(windowId, path, updateTitle = true) {
        this.windowPaths.set(windowId, path);
        this.activeWindowId = windowId;

        // Update window title
        if (updateTitle && window.windowManager) {
            window.windowManager.setWindowTitle(windowId, this.getPathDisplayName(path));
        }

        // Get window element
        const windowInfo = window.windowManager.windows.get(windowId);
        if (!windowInfo) return;

        // Check if we're in grid mode
        const viewMode = this.windowViewModes.get(windowId);
        
        if (viewMode === 'grid') {
            // Grid view for media folders
            const gridContainer = windowInfo.element.querySelector('.finder-grid');
            if (gridContainer) {
                this.buildGridView(gridContainer, path);
            }
        } else {
            // Column view for regular folders
            const columnsContainer = windowInfo.element.querySelector('.finder-columns');
            if (columnsContainer) {
                this.buildColumnView(columnsContainer, path);
            }
            // Update sidebar selection (only for column view)
            this.updateSidebarSelection(windowInfo.element, path);
        }

        // Update status bar
        this.updateStatusBar(windowInfo.element, path);

        // Update toolbar buttons
        this.updateToolbarButtons(windowInfo.element, windowId);
    }

    /**
     * Build column view for a path
     */
    buildColumnView(container, targetPath) {
        container.innerHTML = '';

        // Get path components
        const parts = targetPath.split('/').filter(p => p);
        let currentPath = '';
        const columns = [];

        // Build all columns from root to target
        if (parts.length === 0 || parts[0] !== 'Macintosh HD') {
            // Start with root
            columns.push({ path: '/', name: 'Computer' });
        }

        for (let i = 0; i < parts.length; i++) {
            currentPath += '/' + parts[i];
            columns.push({ path: currentPath, name: parts[i] });
        }

        // Create columns
        columns.forEach((col, index) => {
            const column = this.createColumn(col.path, index === columns.length - 1);
            container.appendChild(column);
        });

        // Scroll to show the last column
        container.scrollLeft = container.scrollWidth;
    }

    /**
     * Build grid view for media folders (Photos/Music)
     */
    buildGridView(container, path) {
        container.innerHTML = '';

        const items = window.fileSystem.getChildren(path);
        
        // Sort alphabetically
        items.sort((a, b) => a.name.localeCompare(b.name));

        items.forEach(item => {
            const gridItem = document.createElement('div');
            gridItem.className = 'grid-item';
            gridItem.dataset.path = item.path;
            gridItem.dataset.type = item.type;

            // Create icon/thumbnail
            let iconContent;
            if (item.type === 'image' && item.imagePath) {
                // Use actual image thumbnail for photos
                iconContent = `<img src="${item.imagePath}" alt="${item.name}" />`;
            } else if (item.type === 'audio') {
                // Music player icon for audio files
                iconContent = `<img src="assets/icons/player-icon.png" alt="${item.name}" style="width: 48px; height: 48px;" />`;
            } else {
                // Default emoji for other types
                iconContent = `<span style="font-size: 48px;">${this.getItemEmoji(item)}</span>`;
            }

            // Truncate long filenames
            let displayName = item.name;
            if (displayName.length > 20) {
                displayName = displayName.substring(0, 17) + '...';
            }

            gridItem.innerHTML = `
                <div class="grid-item-icon">${iconContent}</div>
                <div class="grid-item-name" title="${item.name}">${displayName}</div>
            `;

            // Click handler - select item (and auto-play for audio)
            gridItem.addEventListener('click', (e) => {
                // Deselect all siblings
                container.querySelectorAll('.grid-item').forEach(el => el.classList.remove('selected'));
                gridItem.classList.add('selected');
                
                // Auto-play audio files on single click (only on first click of a double-click sequence)
                if (item.type === 'audio' && e.detail === 1) {
                    window.quickTimePlayer.playFile(item);
                }
                
                e.stopPropagation();
            });

            // Double-click handler - open file (audio excluded since it plays on single-click)
            gridItem.addEventListener('dblclick', () => {
                if (item.type === 'image' || item.type === 'file') {
                    window.apps.openFile(item);
                } else if (item.type === 'folder') {
                    this.navigateTo(item.path);
                }
            });

            container.appendChild(gridItem);
        });

        if (items.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'grid-empty';
            // Show appropriate message for Trash vs other folders
            if (this.isTrashFolder(path)) {
                empty.textContent = 'Trash is Empty';
            } else {
                empty.textContent = 'Empty Folder';
            }
            container.appendChild(empty);
        }
    }

    /**
     * Create a column element
     */
    createColumn(path, isLast) {
        const column = document.createElement('div');
        column.className = 'finder-column';
        column.dataset.path = path;

        const items = window.fileSystem.getChildren(path);
        
        // Sort: folders first, then alphabetically
        items.sort((a, b) => {
            if (a.type === 'folder' && b.type !== 'folder') return -1;
            if (a.type !== 'folder' && b.type === 'folder') return 1;
            return a.name.localeCompare(b.name);
        });

        items.forEach(item => {
            const row = document.createElement('div');
            row.className = 'column-item';
            row.dataset.path = item.path;
            row.dataset.type = item.type;

            // Check if this item is in the current path (selected)
            const currentPath = this.windowPaths.get(this.activeWindowId);
            if (currentPath && currentPath.startsWith(item.path + '/')) {
                row.classList.add('selected');
            }

            row.innerHTML = `
                <span class="item-icon">${this.getItemEmoji(item)}</span>
                <span class="item-name">${item.name}</span>
                ${item.type === 'folder' || item.type === 'app' ? '<span class="item-arrow">▶</span>' : ''}
            `;

            // Click handler
            row.addEventListener('click', () => {
                // Deselect siblings
                column.querySelectorAll('.column-item').forEach(el => el.classList.remove('selected'));
                row.classList.add('selected');

                if (item.type === 'folder') {
                    this.navigateTo(item.path);
                } else if (item.type === 'app') {
                    // Single click on app shows it, double click launches
                }
            });

            // Double-click handler
            row.addEventListener('dblclick', () => {
                if (item.type === 'app') {
                    window.apps.launchApp(item.name);
                } else if (item.type === 'file' || item.type === 'image' || item.type === 'audio') {
                    window.apps.openFile(item);
                }
            });

            column.appendChild(row);
        });

        if (items.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'column-empty';
            empty.textContent = 'Empty Folder';
            column.appendChild(empty);
        }

        return column;
    }

    /**
     * Get emoji for item type
     */
    getItemEmoji(item) {
        const iconStyle = 'width: 16px; height: 16px; vertical-align: middle;';
        const appIconPaths = {
            finder: 'assets/icons/finder-icon.png',
            ie: 'assets/icons/explorer-icon.png',
            quicktime: 'assets/icons/player-icon.png',
            textedit: 'assets/icons/texteditor-icon.png',
            calculator: 'assets/icons/calculator-icon.png'
        };
        if (item.type === 'app' && appIconPaths[item.icon]) {
            return `<img src="${appIconPaths[item.icon]}" alt="${item.name}" style="${iconStyle}" />`;
        }
        switch (item.icon) {
            case 'folder': return '📁';
            case 'harddrive': return '💾';
            case 'document': return '📄';
            case 'image': return '🖼️';
            case 'audio': return '<img src="assets/icons/player-icon.png" alt="audio" style="' + iconStyle + '" />';
            default:
                if (item.type === 'app') return '📦';
                if (item.type === 'folder') return '📁';
                if (item.type === 'image') return '🖼️';
                if (item.type === 'audio') return '<img src="assets/icons/player-icon.png" alt="audio" style="' + iconStyle + '" />';
                return '📄';
        }
    }

    /**
     * Update status bar
     */
    updateStatusBar(windowEl, path) {
        const statusBar = windowEl.querySelector('.finder-statusbar .item-count');
        if (!statusBar) return;

        const items = window.fileSystem.getChildren(path);
        statusBar.textContent = `${items.length} item${items.length !== 1 ? 's' : ''}`;
    }

    /**
     * Update toolbar buttons state
     */
    updateToolbarButtons(windowEl, windowId) {
        const history = this.windowHistory.get(windowId);
        if (!history) return;

        const backBtn = windowEl.querySelector('.toolbar-button.back');
        const forwardBtn = windowEl.querySelector('.toolbar-button.forward');

        if (backBtn) {
            backBtn.classList.toggle('disabled', history.back.length === 0);
        }
        if (forwardBtn) {
            forwardBtn.classList.toggle('disabled', history.forward.length === 0);
        }
    }

    /**
     * Update sidebar selection
     */
    updateSidebarSelection(windowEl, path) {
        const sidebarItems = windowEl.querySelectorAll('.sidebar-item');
        sidebarItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.path === path) {
                item.classList.add('active');
            }
        });
    }

    /**
     * Get display name for a path
     */
    getPathDisplayName(path) {
        if (path === '/' || path === '/Macintosh HD') {
            return 'Macintosh HD';
        }
        // Special handling for Trash folder
        if (this.isTrashFolder(path)) {
            return 'Trash';
        }
        const parts = path.split('/').filter(p => p);
        return parts[parts.length - 1] || 'Macintosh HD';
    }

    /**
     * Create a new folder in the current location
     */
    createNewFolder() {
        if (!this.activeWindowId) {
            this.openNewWindow();
            return;
        }

        const currentPath = this.windowPaths.get(this.activeWindowId);
        if (!currentPath) return;

        const newFolderName = window.fileSystem.createFolder(currentPath, 'untitled folder');
        if (newFolderName) {
            // Refresh the current view
            this.loadPath(this.activeWindowId, currentPath, false);
        }
    }
}

// Additional CSS for Finder (injected)
const finderStyles = document.createElement('style');
finderStyles.textContent = `
    .finder-container {
        display: flex;
        flex-direction: column;
        height: 100%;
        background: #fff;
    }

    .finder-toolbar {
        height: 32px;
        background: linear-gradient(to bottom, #e8e8e8, #d0d0d0);
        border-bottom: 1px solid #999;
        display: flex;
        align-items: center;
        padding: 0 8px;
        gap: 4px;
        flex-shrink: 0;
    }

    .finder-main {
        display: flex;
        flex: 1;
        overflow: hidden;
    }

    .finder-sidebar {
        width: 140px;
        background: linear-gradient(to bottom, #d4dbe4, #c4cdd8);
        border-right: 1px solid #999;
        padding: 8px 0;
        overflow-y: auto;
        flex-shrink: 0;
    }

    .sidebar-section {
        margin-bottom: 12px;
    }

    .sidebar-item {
        display: flex;
        align-items: center;
        padding: 3px 12px;
        cursor: default;
        font-size: 11px;
    }

    .sidebar-item:hover {
        background: rgba(0, 0, 0, 0.05);
    }

    .sidebar-item.active {
        background: var(--aqua-blue);
        color: white;
    }

    .sidebar-icon {
        margin-right: 6px;
        font-size: 12px;
    }

    .finder-content {
        flex: 1;
        background: #fff;
        overflow: hidden;
    }

    .finder-columns {
        display: flex;
        height: 100%;
        overflow-x: auto;
    }

    .finder-column {
        min-width: 180px;
        max-width: 250px;
        border-right: 1px solid #ccc;
        overflow-y: auto;
        flex-shrink: 0;
    }

    .column-item {
        display: flex;
        align-items: center;
        padding: 4px 8px;
        cursor: default;
        font-size: 11px;
        border-bottom: 1px solid #eee;
    }

    .column-item:hover {
        background: #f0f0f0;
    }

    .column-item.selected {
        background: var(--aqua-blue);
        color: white;
    }

    .item-icon {
        margin-right: 6px;
    }

    .item-name {
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .item-arrow {
        font-size: 8px;
        color: #666;
        margin-left: 4px;
    }

    .column-item.selected .item-arrow {
        color: white;
    }

    .column-empty {
        padding: 20px;
        text-align: center;
        color: #999;
        font-size: 11px;
    }

    .finder-statusbar {
        height: 20px;
        background: linear-gradient(to bottom, #e8e8e8, #d0d0d0);
        border-top: 1px solid #999;
        display: flex;
        align-items: center;
        padding: 0 12px;
        font-size: 10px;
        color: #666;
        flex-shrink: 0;
    }

    /* Grid View Styles for Media Folders */
    .finder-content-full {
        width: 100%;
    }

    .finder-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        gap: 16px;
        padding: 16px;
        height: 100%;
        overflow-y: auto;
        background: #fff;
    }

    .grid-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 8px;
        cursor: default;
        border-radius: 4px;
    }

    .grid-item:hover {
        background: rgba(0, 0, 0, 0.05);
    }

    .grid-item.selected {
        background: var(--aqua-blue);
        color: white;
    }

    .grid-item-icon {
        width: 64px;
        height: 64px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 4px;
        overflow: hidden;
        border-radius: 4px;
    }

    .grid-item-icon img {
        max-width: 100%;
        max-height: 100%;
        object-fit: cover;
        border-radius: 4px;
    }

    .grid-item-name {
        font-size: 10px;
        text-align: center;
        word-break: break-word;
        max-width: 90px;
        line-height: 1.2;
    }

    .grid-empty {
        grid-column: 1 / -1;
        padding: 40px;
        text-align: center;
        color: #999;
        font-size: 12px;
    }

    /* Grid mode adjustments */
    .finder-grid-mode .finder-main {
        flex: 1;
        overflow: hidden;
    }
`;
document.head.appendChild(finderStyles);

// Create global instance
window.finder = new Finder();

