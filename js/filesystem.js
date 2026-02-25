/**
 * Mac OS X 10.0.4 Virtual File System
 * Simulates a file system with folders and files
 */

class VirtualFileSystem {
    constructor() {
        this.root = {
            name: 'Macintosh HD',
            type: 'volume',
            icon: 'harddrive',
            children: {
                'Applications': {
                    name: 'Applications',
                    type: 'folder',
                    icon: 'folder',
                    children: {
                        'Finder.app': { name: 'Finder', type: 'app', icon: 'finder' },
                        'Internet Explorer.app': { name: 'Internet Explorer', type: 'app', icon: 'ie' },
                        'QuickTime Player.app': { name: 'QuickTime Player', type: 'app', icon: 'quicktime' },
                        'TextEdit.app': { name: 'TextEdit', type: 'app', icon: 'textedit' },
                        'Calculator.app': { name: 'Calculator', type: 'app', icon: 'calculator' }
                    }
                },
                'System': {
                    name: 'System',
                    type: 'folder',
                    icon: 'folder',
                    children: {
                        'Library': {
                            name: 'Library',
                            type: 'folder',
                            icon: 'folder',
                            children: {
                                'CoreServices': {
                                    name: 'CoreServices',
                                    type: 'folder',
                                    icon: 'folder',
                                    children: {}
                                },
                                'Fonts': {
                                    name: 'Fonts',
                                    type: 'folder',
                                    icon: 'folder',
                                    children: {}
                                }
                            }
                        }
                    }
                },
                'Library': {
                    name: 'Library',
                    type: 'folder',
                    icon: 'folder',
                    children: {
                        'Preferences': {
                            name: 'Preferences',
                            type: 'folder',
                            icon: 'folder',
                            children: {}
                        },
                        'Application Support': {
                            name: 'Application Support',
                            type: 'folder',
                            icon: 'folder',
                            children: {}
                        }
                    }
                },
                'Users': {
                    name: 'Users',
                    type: 'folder',
                    icon: 'folder',
                    children: {
                        'Shared': {
                            name: 'Shared',
                            type: 'folder',
                            icon: 'folder',
                            children: {}
                        },
                        'Andy': {
                            name: 'Andy',
                            type: 'folder',
                            icon: 'folder',
                            children: {
                                'Desktop': {
                                    name: 'Desktop',
                                    type: 'folder',
                                    icon: 'folder',
                                    children: {
                                        'Photos': {
                                            name: 'Photos',
                                            type: 'folder',
                                            icon: 'folder',
                                            children: {
                                                'evanescence.png': {
                                                    name: 'evanescence.png',
                                                    type: 'image',
                                                    icon: 'image',
                                                    size: '245 KB',
                                                    modified: 'Mar 24, 2001',
                                                    imagePath: 'assets/images/evanescence.png'
                                                },
                                                'image-britney.jpeg': {
                                                    name: 'image-britney.jpeg',
                                                    type: 'image',
                                                    icon: 'image',
                                                    size: '180 KB',
                                                    modified: 'Mar 24, 2001',
                                                    imagePath: 'assets/images/image-britney.jpeg'
                                                },
                                                'image-courtney.png': {
                                                    name: 'image-courtney.png',
                                                    type: 'image',
                                                    icon: 'image',
                                                    size: '195 KB',
                                                    modified: 'Mar 24, 2001',
                                                    imagePath: 'assets/images/image-courtney.png'
                                                },
                                                'image-no-clue.png': {
                                                    name: 'image-no-clue.png',
                                                    type: 'image',
                                                    icon: 'image',
                                                    size: '220 KB',
                                                    modified: 'Mar 24, 2001',
                                                    imagePath: 'assets/images/image-no-clue.png'
                                                },
                                                'image-rolling stones.jpg': {
                                                    name: 'image-rolling stones.jpg',
                                                    type: 'image',
                                                    icon: 'image',
                                                    size: '210 KB',
                                                    modified: 'Mar 24, 2001',
                                                    imagePath: 'assets/images/image-rolling stones.jpg'
                                                },
                                                'image-spice.png': {
                                                    name: 'image-spice.png',
                                                    type: 'image',
                                                    icon: 'image',
                                                    size: '175 KB',
                                                    modified: 'Mar 24, 2001',
                                                    imagePath: 'assets/images/image-spice.png'
                                                }
                                            }
                                        },
                                        'Music': {
                                            name: 'Music',
                                            type: 'folder',
                                            icon: 'folder',
                                            children: {
                                                'Aerosmith - Cryin\' (Official Music Video).mp3': {
                                                    name: 'Aerosmith - Cryin\' (Official Music Video).mp3',
                                                    type: 'audio',
                                                    icon: 'audio',
                                                    size: '4.2 MB',
                                                    modified: 'Mar 24, 2001',
                                                    audioPath: 'assets/Aerosmith - Cryin\' (Official Music Video).mp3'
                                                },
                                                'Nirvana - Smells Like Teen Spirit (Official Music Video).mp3': {
                                                    name: 'Nirvana - Smells Like Teen Spirit (Official Music Video).mp3',
                                                    type: 'audio',
                                                    icon: 'audio',
                                                    size: '3.8 MB',
                                                    modified: 'Mar 24, 2001',
                                                    audioPath: 'assets/Nirvana - Smells Like Teen Spirit (Official Music Video).mp3'
                                                },
                                                'R.E.M. - Losing My Religion Lyrics.mp3': {
                                                    name: 'R.E.M. - Losing My Religion Lyrics.mp3',
                                                    type: 'audio',
                                                    icon: 'audio',
                                                    size: '4.5 MB',
                                                    modified: 'Mar 24, 2001',
                                                    audioPath: 'assets/R.E.M. - Losing My Religion Lyrics.mp3'
                                                },
                                                'Madonna - Vogue (Official Video).mp3': {
                                                    name: 'Madonna - Vogue (Official Video).mp3',
                                                    type: 'audio',
                                                    icon: 'audio',
                                                    size: '4.0 MB',
                                                    modified: 'Mar 24, 2001',
                                                    audioPath: 'assets/Madonna - Vogue (Official Video).mp3'
                                                },
                                                'Evanescence-BringMeToLife.mp3': {
                                                    name: 'Evanescence-BringMeToLife.mp3',
                                                    type: 'audio',
                                                    icon: 'audio',
                                                    size: '3.6 MB',
                                                    modified: 'Mar 24, 2001',
                                                    audioPath: 'assets/audio/Evanescence-BringMeToLife.mp3'
                                                }
                                            }
                                        }
                                    }
                                },
                                'Documents': {
                                    name: 'Documents',
                                    type: 'folder',
                                    icon: 'folder',
                                    children: {
                                        'Welcome.txt': {
                                            name: 'Welcome.txt',
                                            type: 'file',
                                            icon: 'document',
                                            size: '2 KB',
                                            modified: 'Mar 24, 2001',
                                            content: 'Welcome to Mac OS X!\n\nThis is a whole new way to use your Mac.'
                                        },
                                        'ReadMe.rtf': {
                                            name: 'ReadMe.rtf',
                                            type: 'file',
                                            icon: 'document',
                                            size: '4 KB',
                                            modified: 'Mar 24, 2001'
                                        }
                                    }
                                },
                                'Pictures': {
                                    name: 'Pictures',
                                    type: 'folder',
                                    icon: 'folder',
                                    children: {}
                                },
                                'Music': {
                                    name: 'Music',
                                    type: 'folder',
                                    icon: 'folder',
                                    children: {}
                                },
                                'Movies': {
                                    name: 'Movies',
                                    type: 'folder',
                                    icon: 'folder',
                                    children: {}
                                },
                                'Library': {
                                    name: 'Library',
                                    type: 'folder',
                                    icon: 'folder',
                                    children: {
                                        'Preferences': {
                                            name: 'Preferences',
                                            type: 'folder',
                                            icon: 'folder',
                                            children: {}
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        };

        this.currentUser = 'Andy';
        this.homePath = `/Macintosh HD/Users/${this.currentUser}`;
        
        // Trash contents
        this.trash = [];
        
        // Create Trash folder in Desktop for visual representation
        this.trashPath = `${this.homePath}/Desktop/.Trash`;
    }

    /**
     * Parse a path into components
     */
    parsePath(path) {
        if (!path || path === '/') return [];
        return path.split('/').filter(p => p && p !== 'Macintosh HD');
    }

    /**
     * Get item at a specific path
     */
    getItem(path) {
        if (!path || path === '/' || path === '/Macintosh HD') {
            return this.root;
        }

        const parts = this.parsePath(path);
        let current = this.root;

        for (const part of parts) {
            if (!current.children || !current.children[part]) {
                return null;
            }
            current = current.children[part];
        }

        return current;
    }

    /**
     * Get children of a folder
     */
    getChildren(path) {
        // Special handling for Trash folder
        if (path === this.trashPath) {
            return this.getTrashChildren();
        }
        
        const item = this.getItem(path);
        if (!item || !item.children) return [];
        
        return Object.entries(item.children).map(([key, value]) => ({
            ...value,
            path: `${path}/${key}`.replace('//', '/')
        }));
    }

    /**
     * Get path for special locations
     */
    getSpecialPath(location) {
        const paths = {
            'computer': '/',
            'home': this.homePath,
            'desktop': `${this.homePath}/Desktop`,
            'documents': `${this.homePath}/Documents`,
            'applications': '/Macintosh HD/Applications',
            'trash': this.trashPath
        };
        return paths[location] || '/';
    }

    /**
     * Get trash contents as children (for Finder display)
     */
    getTrashChildren() {
        return this.trash.map((item, index) => ({
            ...item,
            path: `${this.trashPath}/${item.name}`
        }));
    }

    /**
     * Get parent path
     */
    getParentPath(path) {
        const parts = path.split('/').filter(p => p);
        parts.pop();
        return '/' + parts.join('/') || '/';
    }

    /**
     * Move item to trash
     */
    moveToTrash(path) {
        const item = this.getItem(path);
        if (!item) return false;

        const parentPath = this.getParentPath(path);
        const parent = this.getItem(parentPath);
        const itemName = path.split('/').pop();

        if (parent && parent.children && parent.children[itemName]) {
            this.trash.push({
                ...item,
                originalPath: path
            });
            delete parent.children[itemName];
            return true;
        }
        return false;
    }

    /**
     * Empty trash
     */
    emptyTrash() {
        this.trash = [];
    }

    /**
     * Check if trash is empty
     */
    isTrashEmpty() {
        return this.trash.length === 0;
    }

    /**
     * Create a new folder
     */
    createFolder(parentPath, name) {
        const parent = this.getItem(parentPath);
        if (!parent || !parent.children) return false;

        let folderName = name;
        let counter = 1;
        while (parent.children[folderName]) {
            folderName = `${name} ${counter}`;
            counter++;
        }

        parent.children[folderName] = {
            name: folderName,
            type: 'folder',
            icon: 'folder',
            children: {}
        };

        return folderName;
    }
}

// Create global instance
window.fileSystem = new VirtualFileSystem();

