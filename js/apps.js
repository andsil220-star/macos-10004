/**
 * Mac OS X 10.0.4 Application Manager
 * Handles launching and managing applications
 */

class AppManager {
    constructor() {
        this.runningApps = new Map();
        this.appConfigs = {
            'Finder': {
                id: 'finder',
                launch: () => this.openFinder()
            },
            'System Preferences': {
                id: 'sysprefs',
                launch: () => this.openSystemPreferences()
            },
            'TextEdit': {
                id: 'textedit',
                launch: () => this.openTextEdit()
            },
            'Terminal': {
                id: 'terminal',
                launch: () => this.openTerminal()
            },
            'Mail': {
                id: 'mail',
                launch: () => this.openPlaceholderApp('Mail', 'mail')
            },
            'Internet Explorer': {
                id: 'ie',
                launch: () => this.openPlaceholderApp('Internet Explorer', 'ie')
            },
            'iTunes': {
                id: 'itunes',
                launch: () => this.openPlaceholderApp('iTunes', 'itunes')
            },
            'QuickTime Player': {
                id: 'quicktime',
                launch: () => this.openQuickTime()
            },
            'Calculator': {
                id: 'calculator',
                launch: () => this.openCalculator()
            }
        };
    }

    /**
     * Launch an application
     */
    launchApp(appName, forceNew = false) {
        const config = this.appConfigs[appName];
        if (!config) {
            // Unknown app - show a generic placeholder
            this.openPlaceholderApp(appName, 'generic-app');
            return;
        }

        // Check if already running and not forcing new
        if (!forceNew && this.runningApps.has(appName)) {
            // Bring existing window to front
            const windowId = this.runningApps.get(appName);
            if (window.windowManager.windows.has(windowId)) {
                window.windowManager.activateWindow(windowId);
                return;
            }
        }

        config.launch();
    }

    /**
     * Open Finder (singleton - activates existing window or creates new one)
     */
    openFinder() {
        const appName = 'Finder';
        
        // Check if any Finder window exists
        const existingWindowId = this.runningApps.get(appName);
        if (existingWindowId && window.windowManager.windows.has(existingWindowId)) {
            window.windowManager.activateWindow(existingWindowId);
            window.menuBar.setActiveApp(appName);
            return;
        }
        
        // Also check if there are any finder windows in the window manager
        if (window.finder && window.finder.activeWindowId) {
            const activeId = window.finder.activeWindowId;
            if (window.windowManager.windows.has(activeId)) {
                window.windowManager.activateWindow(activeId);
                window.menuBar.setActiveApp(appName);
                this.runningApps.set(appName, activeId);
                return;
            }
        }
        
        // No existing window - create a new one
        if (window.finder) {
            const windowInfo = window.finder.openNewWindow();
            if (windowInfo) {
                this.runningApps.set(appName, windowInfo.id);
            }
            window.menuBar.setActiveApp(appName);
        }
    }

    /**
     * Open a file
     */
    openFile(file) {
        if (file.type === 'image') {
            // Open with image viewer
            this.openImageViewer(file);
        } else if (file.type === 'audio') {
            // Open with QuickTime Player
            this.openQuickTime(file);
        } else if (file.type === 'file') {
            // Check file extension
            const fileName = file.name.toLowerCase();
            if (fileName.endsWith('.png') || fileName.endsWith('.jpg') || fileName.endsWith('.jpeg') || fileName.endsWith('.gif')) {
                this.openImageViewer(file);
            } else if (fileName.endsWith('.mp3') || fileName.endsWith('.m4a') || fileName.endsWith('.wav')) {
                // Open audio files with QuickTime Player
                this.openQuickTime(file);
            } else {
                // Open with TextEdit
                this.openTextEdit(file);
            }
        }
    }

    /**
     * Open Image Viewer
     */
    openImageViewer(file) {
        const windowId = `imageviewer-${Date.now()}`;
        const imagePath = file.imagePath || `assets/images/${file.name}`;
        const title = file.name || 'Image';

        // Calculate window size based on a reasonable default
        // Images will be scaled to fit
        const viewerContent = `
            <div class="imageviewer-container" style="display: flex; align-items: center; justify-content: center; height: 100%; background: #ddd; overflow: auto;">
                <img id="imageviewer-img-${windowId}" 
                     src="${imagePath}" 
                     alt="${title}"
                     style="max-width: 100%; max-height: 100%; object-fit: contain; display: block;">
            </div>
        `;

        window.windowManager.createWindow({
            id: windowId,
            title: title,
            width: 600,
            height: 500,
            x: 200 + Math.random() * 50,
            y: 100 + Math.random() * 50,
            content: viewerContent,
            app: 'Image Viewer'
        });

        // Handle image load and resize window if needed
        setTimeout(() => {
            const img = document.getElementById(`imageviewer-img-${windowId}`);
            if (img) {
                img.onload = function() {
                    // Optionally adjust window size to fit image (with max limits)
                    const windowInfo = window.windowManager.windows.get(windowId);
                    if (windowInfo && img.naturalWidth && img.naturalHeight) {
                        const maxWidth = 800;
                        const maxHeight = 600;
                        const aspectRatio = img.naturalWidth / img.naturalHeight;
                        
                        let newWidth = Math.min(img.naturalWidth + 40, maxWidth);
                        let newHeight = newWidth / aspectRatio;
                        
                        if (newHeight > maxHeight) {
                            newHeight = maxHeight;
                            newWidth = newHeight * aspectRatio;
                        }
                        
                        // Update window size
                        windowInfo.element.style.width = `${newWidth}px`;
                        windowInfo.element.style.height = `${newHeight + 40}px`; // +40 for title bar
                    }
                };
            }
        }, 0);
    }

    /**
     * Open System Preferences (singleton)
     */
    openSystemPreferences() {
        const appName = 'System Preferences';
        
        // Check if window already exists
        const existingWindowId = this.runningApps.get(appName);
        if (existingWindowId && window.windowManager.windows.has(existingWindowId)) {
            window.windowManager.activateWindow(existingWindowId);
            window.menuBar.setActiveApp(appName);
            return;
        }
        
        const windowId = 'sysprefs-main';
        
        const content = `
            <div class="sysprefs-container" style="padding: 20px; background: linear-gradient(to bottom, #e8e8e8, #d0d0d0); min-height: 300px;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h2 style="font-size: 18px; font-weight: normal; color: #333;">System Preferences</h2>
                </div>
                <div class="sysprefs-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px;">
                    ${this.createPrefPane('Personal', [
                        { name: 'Desktop', icon: '🖼️' },
                        { name: 'Dock', icon: '📐' },
                        { name: 'General', icon: '⚙️' },
                        { name: 'International', icon: '🌍' }
                    ])}
                    ${this.createPrefPane('Hardware', [
                        { name: 'Displays', icon: '🖥️' },
                        { name: 'Sound', icon: '🔊' },
                        { name: 'Keyboard', icon: '⌨️' },
                        { name: 'Mouse', icon: '🖱️' }
                    ])}
                    ${this.createPrefPane('Internet & Network', [
                        { name: 'Internet', icon: '🌐' },
                        { name: 'Network', icon: '📡' },
                        { name: 'Sharing', icon: '🔗' }
                    ])}
                    ${this.createPrefPane('System', [
                        { name: 'Users', icon: '👤' },
                        { name: 'Date & Time', icon: '🕐' },
                        { name: 'Startup Disk', icon: '💾' }
                    ])}
                </div>
            </div>
        `;

        window.windowManager.createWindow({
            id: windowId,
            title: 'System Preferences',
            width: 500,
            height: 400,
            x: 150,
            y: 80,
            content: content,
            app: appName,
            onClose: () => {
                this.runningApps.delete(appName);
                if (window.dock) window.dock.setAppRunning('sysprefs', false);
            }
        });

        this.runningApps.set(appName, windowId);
        window.menuBar.setActiveApp(appName);
    }

    /**
     * Create preference pane section
     */
    createPrefPane(category, items) {
        return items.map(item => `
            <div class="pref-item" style="text-align: center; cursor: default;">
                <div style="font-size: 32px; margin-bottom: 4px;">${item.icon}</div>
                <div style="font-size: 10px; color: #333;">${item.name}</div>
            </div>
        `).join('');
    }

    /**
     * Open TextEdit (singleton when launched from dock, allows multiple when opening files)
     */
    openTextEdit(file = null) {
        const appName = 'TextEdit';
        
        // If no file specified (dock click), use singleton behavior
        if (!file) {
            const existingWindowId = this.runningApps.get(appName);
            if (existingWindowId && window.windowManager.windows.has(existingWindowId)) {
                window.windowManager.activateWindow(existingWindowId);
                window.menuBar.setActiveApp(appName);
                return;
            }
        }
        
        const windowId = `textedit-${Date.now()}`;
        const title = file ? file.name : 'Untitled';
        const content = file ? (file.content || '') : '';

        const editorContent = `
            <div class="textedit-container" style="display: flex; flex-direction: column; height: 100%;">
                <div class="textedit-toolbar" style="height: 28px; background: linear-gradient(to bottom, #e8e8e8, #d0d0d0); border-bottom: 1px solid #999; display: flex; align-items: center; padding: 0 8px; gap: 4px;">
                    <select id="font-family-select-${windowId}" style="font-size: 11px; padding: 2px;">
                        <option>Lucida Grande</option>
                        <option>Monaco</option>
                        <option>Helvetica</option>
                        <option>Times</option>
                    </select>
                    <select id="font-size-select-${windowId}" style="font-size: 11px; padding: 2px; width: 50px;">
                        <option>12</option>
                        <option>14</option>
                        <option>18</option>
                        <option>24</option>
                    </select>
                    <div style="flex: 1;"></div>
                    <button id="bold-btn-${windowId}" class="toolbar-button" style="font-weight: bold;">B</button>
                    <button id="italic-btn-${windowId}" class="toolbar-button" style="font-style: italic;">I</button>
                    <button id="underline-btn-${windowId}" class="toolbar-button" style="text-decoration: underline;">U</button>
                </div>
                <div id="textedit-content-${windowId}" class="textedit-content" contenteditable="true" style="flex: 1; border: none; padding: 12px; font-family: 'Lucida Grande', sans-serif; font-size: 12px; resize: none; outline: none; overflow-y: auto; background: #ffffff;">${content}</div>
            </div>
        `;

        window.windowManager.createWindow({
            id: windowId,
            title: title,
            width: 500,
            height: 400,
            x: 180,
            y: 100,
            content: editorContent,
            app: appName,
            onClose: () => {
                this.runningApps.delete(appName);
                if (window.dock) window.dock.setAppRunning('textedit', false);
            }
        });

        // Initialize editor event listeners
        this.initTextEditEditor(windowId);

        this.runningApps.set(appName, windowId);
        window.menuBar.setActiveApp(appName);
    }

    /**
     * Initialize TextEdit editor with event listeners
     */
    initTextEditEditor(windowId) {
        // Use setTimeout to ensure DOM is ready
        setTimeout(() => {
            // Get references to toolbar controls
            const fontFamilySelect = document.getElementById(`font-family-select-${windowId}`);
            const fontSizeSelect = document.getElementById(`font-size-select-${windowId}`);
            const boldBtn = document.getElementById(`bold-btn-${windowId}`);
            const italicBtn = document.getElementById(`italic-btn-${windowId}`);
            const underlineBtn = document.getElementById(`underline-btn-${windowId}`);
            const contentDiv = document.getElementById(`textedit-content-${windowId}`);

            if (!contentDiv || !fontFamilySelect || !fontSizeSelect || !boldBtn || !italicBtn || !underlineBtn) {
                return; // Elements not ready yet
            }

        // Font family change handler
        fontFamilySelect.addEventListener('change', (e) => {
            const fontFamily = e.target.value;
            contentDiv.focus();
            
            // Check if there's a selection
            const selection = window.getSelection();
            if (selection.rangeCount > 0 && !selection.isCollapsed) {
                // Apply to selection
                document.execCommand('styleWithCSS', false, true);
                document.execCommand('fontName', false, fontFamily);
            } else {
                // Set for caret position (new text)
                document.execCommand('styleWithCSS', false, true);
                document.execCommand('fontName', false, fontFamily);
            }
        });

        // Font size change handler
        fontSizeSelect.addEventListener('change', (e) => {
            const fontSize = e.target.value + 'px';
            contentDiv.focus();
            
            // Check if there's a selection
            const selection = window.getSelection();
            if (selection.rangeCount > 0 && !selection.isCollapsed) {
                // Apply to selection - wrap in span with font size
                const range = selection.getRangeAt(0);
                const span = document.createElement('span');
                span.style.fontSize = fontSize;
                try {
                    range.surroundContents(span);
                } catch (e) {
                    // If surroundContents fails, extract and wrap
                    const contents = range.extractContents();
                    span.appendChild(contents);
                    range.insertNode(span);
                }
            } else {
                // Set for caret position (new text) - insert a zero-width space with style
                if (selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    const span = document.createElement('span');
                    span.style.fontSize = fontSize;
                    const textNode = document.createTextNode('\u200B'); // Zero-width space
                    span.appendChild(textNode);
                    range.insertNode(span);
                    // Place cursor after the zero-width space
                    range.setStartAfter(textNode);
                    range.collapse(true);
                    selection.removeAllRanges();
                    selection.addRange(range);
                }
            }
        });

        // Bold button handler
        boldBtn.addEventListener('click', () => {
            contentDiv.focus();
            document.execCommand('bold', false, null);
        });

        // Italic button handler
        italicBtn.addEventListener('click', () => {
            contentDiv.focus();
            document.execCommand('italic', false, null);
        });

        // Underline button handler
        underlineBtn.addEventListener('click', () => {
            contentDiv.focus();
            document.execCommand('underline', false, null);
        });
        }, 0);
    }


    /**
     * Open Terminal (singleton)
     */
    openTerminal() {
        const appName = 'Terminal';
        
        // Check if window already exists
        const existingWindowId = this.runningApps.get(appName);
        if (existingWindowId && window.windowManager.windows.has(existingWindowId)) {
            window.windowManager.activateWindow(existingWindowId);
            window.menuBar.setActiveApp(appName);
            return;
        }
        
        const windowId = `terminal-${Date.now()}`;

        const terminalContent = `
            <div class="terminal-container" style="background: #000; color: #00ff00; font-family: Monaco, monospace; font-size: 12px; padding: 8px; height: 100%; overflow-y: auto;">
                <div>Last login: Sat Mar 24 10:00:00 on console</div>
                <div>Welcome to Darwin!</div>
                <div style="margin-top: 8px;">
                    <span style="color: #00ff00;">[localhost:~] Andy% </span>
                    <span class="terminal-cursor" style="background: #00ff00; color: #000; animation: blink 1s step-end infinite;">_</span>
                </div>
            </div>
            <style>
                @keyframes blink {
                    50% { opacity: 0; }
                }
            </style>
        `;

        window.windowManager.createWindow({
            id: windowId,
            title: 'Terminal',
            width: 550,
            height: 300,
            x: 200,
            y: 120,
            content: terminalContent,
            app: appName,
            onClose: () => {
                this.runningApps.delete(appName);
                if (window.dock) window.dock.setAppRunning('terminal', false);
            }
        });

        this.runningApps.set(appName, windowId);
        window.menuBar.setActiveApp(appName);
    }

    /**
     * Open QuickTime Player (singleton when launched from dock)
     */
    openQuickTime(file = null) {
        const appName = 'QuickTime Player';
        
        // If no file specified (dock click), use singleton behavior
        if (!file) {
            const existingWindowId = this.runningApps.get(appName);
            if (existingWindowId && window.windowManager.windows.has(existingWindowId)) {
                window.windowManager.activateWindow(existingWindowId);
                window.menuBar.setActiveApp(appName);
                return;
            }
        }
        
        if (window.quickTimePlayer) {
            const windowInfo = window.quickTimePlayer.openNewWindow(file);
            const windowId = windowInfo.id;
            this.runningApps.set(appName, windowId);
            window.menuBar.setActiveApp(appName);
        }
    }

    /**
     * Open Calculator (singleton - only one window allowed)
     */
    openCalculator() {
        if (window.calculator) {
            // Check if Calculator window already exists
            const existingWindowId = this.runningApps.get('Calculator');
            if (existingWindowId && window.windowManager.windows.has(existingWindowId)) {
                // Window exists - just activate it
                window.windowManager.activateWindow(existingWindowId);
                window.menuBar.setActiveApp('Calculator');
                return;
            }
            
            // No existing window - create a new one
            const windowInfo = window.calculator.openNewWindow();
            const windowId = windowInfo.id;
            this.runningApps.set('Calculator', windowId);
            window.menuBar.setActiveApp('Calculator');
        }
    }

    /**
     * Open a placeholder app window (singleton)
     */
    openPlaceholderApp(appName, iconClass) {
        // Check if window already exists
        const existingWindowId = this.runningApps.get(appName);
        if (existingWindowId && window.windowManager.windows.has(existingWindowId)) {
            window.windowManager.activateWindow(existingWindowId);
            window.menuBar.setActiveApp(appName);
            return;
        }
        
        const windowId = `${iconClass}-${Date.now()}`;

        const content = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: linear-gradient(to bottom, #f8f8f8, #e8e8e8); padding: 40px;">
                <div class="icon-app icon-${iconClass}" style="width: 64px; height: 64px; margin-bottom: 16px;"></div>
                <h2 style="font-size: 18px; font-weight: normal; margin-bottom: 8px;">${appName}</h2>
                <p style="font-size: 11px; color: #666; text-align: center;">This application is not yet implemented in this simulation.</p>
            </div>
        `;

        window.windowManager.createWindow({
            id: windowId,
            title: appName,
            width: 400,
            height: 300,
            x: 200 + Math.random() * 50,
            y: 100 + Math.random() * 50,
            content: content,
            app: appName,
            onClose: () => {
                this.runningApps.delete(appName);
                if (window.dock) window.dock.setAppRunning(iconClass, false);
            }
        });

        this.runningApps.set(appName, windowId);
        window.menuBar.setActiveApp(appName);
    }
}

// Create global instance
window.apps = new AppManager();

