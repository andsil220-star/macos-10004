/**
 * Mac OS X 10.0.4 Desktop - Main Entry Point
 * Initializes all components and manages desktop icons
 */

class DesktopIcons {
    constructor() {
        this.container = document.getElementById('desktop-icons');
        this.selectedIcon = null;
        
        this.initDesktopIcons();
        this.initEventListeners();
    }

    /**
     * Initialize desktop icons
     */
    initDesktopIcons() {
        // Create Macintosh HD icon
        const hdIcon = this.createIcon({
            id: 'macintosh-hd',
            name: 'Macintosh HD',
            iconClass: 'icon-harddrive',
            onDoubleClick: () => {
                window.finder.openNewWindow('/Macintosh HD');
            }
        });
        this.container.appendChild(hdIcon);

        // Create Calculator icon
        const calcIcon = this.createIcon({
            id: 'calculator',
            name: 'Calculator',
            iconImage: 'assets/icons/calculator-icon.png',
            onDoubleClick: () => {
                window.apps.launchApp('Calculator');
            }
        });
        this.container.appendChild(calcIcon);

        // Create Photos folder icon
        const photosIcon = this.createIcon({
            id: 'photos',
            name: 'Photos',
            iconClass: 'icon-folder',
            onDoubleClick: () => {
                const photosPath = window.fileSystem.getSpecialPath('desktop') + '/Photos';
                window.finder.openNewWindow(photosPath);
            }
        });
        this.container.appendChild(photosIcon);

        // Create Music folder icon
        const musicIcon = this.createIcon({
            id: 'music',
            name: 'Music',
            iconClass: 'icon-folder',
            onDoubleClick: () => {
                const musicPath = window.fileSystem.getSpecialPath('desktop') + '/Music';
                window.finder.openNewWindow(musicPath);
            }
        });
        this.container.appendChild(musicIcon);
    }

    /**
     * Create a desktop icon
     */
    createIcon(config) {
        const icon = document.createElement('div');
        icon.className = 'desktop-icon';
        icon.dataset.id = config.id;

        const iconImageContainer = document.createElement('div');
        iconImageContainer.className = 'icon-image';
        
        // Use image file if provided, otherwise use CSS class
        if (config.iconImage) {
            const img = document.createElement('img');
            img.src = config.iconImage;
            img.alt = config.name;
            iconImageContainer.appendChild(img);
        } else if (config.iconClass) {
            iconImageContainer.classList.add(config.iconClass);
        }

        const label = document.createElement('div');
        label.className = 'icon-label';
        label.textContent = config.name;

        icon.appendChild(iconImageContainer);
        icon.appendChild(label);

        // Click to select
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectIcon(icon);
        });

        // Double-click to open
        icon.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (config.onDoubleClick) {
                config.onDoubleClick();
            }
        });

        // Make draggable
        this.makeIconDraggable(icon);

        return icon;
    }

    /**
     * Select an icon
     */
    selectIcon(icon) {
        // Deselect all
        this.container.querySelectorAll('.desktop-icon').forEach(i => {
            i.classList.remove('selected');
        });

        // Select this one
        icon.classList.add('selected');
        this.selectedIcon = icon;

        // Deactivate windows when clicking desktop icon
        if (window.windowManager) {
            window.windowManager.deactivateAll();
        }
    }

    /**
     * Deselect all icons
     */
    deselectAll() {
        this.container.querySelectorAll('.desktop-icon').forEach(i => {
            i.classList.remove('selected');
        });
        this.selectedIcon = null;
    }

    /**
     * Make an icon draggable
     */
    makeIconDraggable(icon) {
        let isDragging = false;
        let startX, startY;
        let offsetX, offsetY;

        icon.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = icon.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            
            // Don't switch to absolute positioning yet - only when actually dragging
            // This prevents icons from disappearing on simple clicks
            
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            // Only start visual drag if moved enough
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
                // Switch to absolute positioning only when actually dragging
                if (icon.style.position !== 'absolute') {
                    const rect = icon.getBoundingClientRect();
                    const desktopArea = document.getElementById('desktop-area');
                    const desktopRect = desktopArea.getBoundingClientRect();
                    
                    // Calculate position relative to desktop-area, not viewport
                    icon.style.position = 'absolute';
                    icon.style.right = 'auto';
                    icon.style.left = `${rect.left - desktopRect.left}px`;
                    icon.style.top = `${rect.top - desktopRect.top}px`;
                }
                
                const desktopArea = document.getElementById('desktop-area');
                const desktopRect = desktopArea.getBoundingClientRect();
                
                // Calculate new position relative to desktop-area
                let newX = e.clientX - desktopRect.left - offsetX;
                let newY = e.clientY - desktopRect.top - offsetY;

                // Keep within bounds
                newX = Math.max(0, Math.min(desktopRect.width - icon.offsetWidth, newX));
                newY = Math.max(0, Math.min(desktopRect.height - icon.offsetHeight, newY));

                icon.style.left = `${newX}px`;
                icon.style.top = `${newY}px`;
            }
        });

        document.addEventListener('mouseup', (e) => {
            // If icon was moved, keep it in absolute position
            // If it was just a click (no movement), reset to original positioning
            if (isDragging) {
                const moved = Math.abs(e.clientX - startX) > 3 || Math.abs(e.clientY - startY) > 3;
                if (!moved && icon.style.position === 'absolute') {
                    // Reset to original positioning if it was just a click
                    icon.style.position = '';
                    icon.style.left = '';
                    icon.style.top = '';
                    icon.style.right = '';
                }
            }
            
            isDragging = false;
        });
    }

    /**
     * Update trash icon appearance (dock only - desktop trash removed)
     */
    updateTrashIcon() {
        // Trash icon is now only in the dock, so this method is kept for compatibility
        // but doesn't need to update desktop icon anymore
        if (window.dock) {
            window.dock.updateTrashIcon();
        }
    }

    /**
     * Initialize event listeners
     */
    initEventListeners() {
        // Click on desktop to deselect icons
        document.getElementById('desktop-area').addEventListener('click', (e) => {
            if (e.target.id === 'desktop-area') {
                this.deselectAll();
            }
        });

        // Keyboard shortcuts for desktop
        document.addEventListener('keydown', (e) => {
            if (this.selectedIcon) {
                if (e.key === 'Enter') {
                    // Open selected item
                    this.selectedIcon.dispatchEvent(new MouseEvent('dblclick'));
                } else if (e.key === 'Backspace' && (e.metaKey || e.ctrlKey)) {
                    // Move to trash
                    const id = this.selectedIcon.dataset.id;
                    if (id !== 'trash' && id !== 'macintosh-hd') {
                        // Would move to trash
                    }
                }
            }
        });
    }
}

/**
 * Initialize the Mac OS X Desktop
 */
function initMacOSDesktop() {
    console.log('Mac OS X 10.0.4 - Starting up...');

    // Desktop icons (depends on fileSystem)
    window.desktopIcons = new DesktopIcons();

    // Set initial app to Finder
    window.menuBar.setActiveApp('Finder');

    console.log('Mac OS X 10.0.4 - Ready!');
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMacOSDesktop);
} else {
    initMacOSDesktop();
}

