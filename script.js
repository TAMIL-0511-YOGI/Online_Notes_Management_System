/* ===============================================
   ONLINE NOTES MANAGEMENT SYSTEM - JAVASCRIPT
   ES6 Features: Classes, Arrow Functions, 
   Destructuring, Array Methods, Spread Operator
   =============================================== */

// ========== Note Class (ES6 Class) ==========
class Note {
    constructor(id, title, content, color = '#FFE5E5', createdDate = new Date()) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.color = color;
        this.createdDate = createdDate;
        this.updatedDate = createdDate;
    }

    // ES6 Method: Update note content
    update = (title, content, color) => {
        this.title = title;
        this.content = content;
        this.color = color;
        this.updatedDate = new Date();
    }

    // Format date using arrow function
    getFormattedDate = () => {
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return this.updatedDate.toLocaleDateString('en-US', options);
    }

    // Convert to JSON for storage
    toJSON() {
        return {
            id: this.id,
            title: this.title,
            content: this.content,
            color: this.color,
            createdDate: this.createdDate.toISOString(),
            updatedDate: this.updatedDate.toISOString()
        };
    }

    // Static method to create Note from JSON
    static fromJSON(data) {
        return new Note(
            data.id,
            data.title,
            data.content,
            data.color,
            new Date(data.updatedDate)
        );
    }
}

// ========== NoteManager Class (ES6 Class) ==========
class NoteManager {
    constructor() {
        this.notes = [];
        this.currentEditingId = null;
        this.selectedColor = '#FFE5E5';
        this.loadFromLocalStorage();
    }

    // ES6 Arrow Function: Add new note
    addNote = (title, content, color) => {
        const id = this.generateId();
        const note = new Note(id, title, content, color);
        this.notes.push(note);
        this.saveToLocalStorage();
        return note;
    }

    // ES6 Arrow Function: Update existing note
    updateNote = (id, title, content, color) => {
        const note = this.findNoteById(id);
        if (note) {
            note.update(title, content, color);
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    // ES6 Arrow Function: Delete note by ID
    deleteNote = (id) => {
        // Using array filter method (ES6)
        this.notes = this.notes.filter(note => note.id !== id);
        this.saveToLocalStorage();
    }

    // ES6 Arrow Function: Find note by ID using array find
    findNoteById = (id) => {
        return this.notes.find(note => note.id === id);
    }

    // ES6 Arrow Function with destructuring: Search notes
    searchNotes = (query) => {
        const lowerQuery = query.toLowerCase();
        // Using array filter and destructuring
        return this.notes.filter(({ title, content }) =>
            title.toLowerCase().includes(lowerQuery) ||
            content.toLowerCase().includes(lowerQuery)
        );
    }

    // ES6 Arrow Function: Get all notes sorted by recent
    getRecentNotes = () => {
        // Using spread operator and sort
        return [...this.notes].sort((a, b) => b.updatedDate - a.updatedDate);
    }

    // ES6 Arrow Function: Get notes sorted alphabetically
    getAlphabeticalNotes = () => {
        // Using spread operator and sort
        return [...this.notes].sort((a, b) => a.title.localeCompare(b.title));
    }

    // ES6 Arrow Function: Generate unique ID
    generateId = () => {
        return '_' + Math.random().toString(36).substr(2, 9);
    }

    // ES6 Arrow Function: Get statistics
    getStats = () => {
        // Using destructuring and computed values
        return {
            totalNotes: this.notes.length,
            averageLength: this.notes.length > 0
                ? Math.round(this.notes.reduce((sum, note) => sum + note.content.length, 0) / this.notes.length)
                : 0
        };
    }

    // LocalStorage: Save notes to browser storage
    saveToLocalStorage = () => {
        try {
            // Using map with arrow function to convert to JSON
            const notesData = this.notes.map(note => note.toJSON());
            localStorage.setItem('notes', JSON.stringify(notesData));
        } catch (error) {
            console.error('Error saving notes:', error);
        }
    }

    // LocalStorage: Load notes from browser storage
    loadFromLocalStorage = () => {
        try {
            const notesData = localStorage.getItem('notes');
            if (notesData) {
                // Using map with arrow function to convert from JSON
                this.notes = JSON.parse(notesData).map(data => Note.fromJSON(data));
            }
        } catch (error) {
            console.error('Error loading notes:', error);
        }
    }
}

// ========== UI Manager Class ==========
class UIManager {
    // ES6 Constructor with destructuring
    constructor({
        titleInput,
        contentInput,
        colorInput,
        saveBtn,
        clearBtn,
        searchInput,
        notesList,
        totalNotesSpan,
        searchResultsSpan,
        filterBtns,
        colorBtns,
        deleteModal,
        confirmDeleteBtn,
        cancelDeleteBtn,
        toast,
        editStatus
    }) {
        // ES6 Destructuring in constructor
        this.titleInput = titleInput;
        this.contentInput = contentInput;
        this.colorInput = colorInput;
        this.saveBtn = saveBtn;
        this.clearBtn = clearBtn;
        this.searchInput = searchInput;
        this.notesList = notesList;
        this.totalNotesSpan = totalNotesSpan;
        this.searchResultsSpan = searchResultsSpan;
        this.filterBtns = filterBtns;
        this.colorBtns = colorBtns;
        this.deleteModal = deleteModal;
        this.confirmDeleteBtn = confirmDeleteBtn;
        this.cancelDeleteBtn = cancelDeleteBtn;
        this.toast = toast;
        this.editStatus = editStatus;
        this.noteManager = new NoteManager();
        this.currentFilter = 'all';
        this.pendingDeleteId = null;
    }

    // Initialize the application
    initialize = () => {
        this.setupEventListeners();
        this.renderNotes();
        this.updateStats();
    }

    // Setup all event listeners
    setupEventListeners = () => {
        // Save button
        this.saveBtn.addEventListener('click', () => this.handleSaveNote());

        // Clear button
        this.clearBtn.addEventListener('click', () => this.clearForm());

        // Search input with debounce
        this.searchInput.addEventListener('input', (e) => {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => this.handleSearch(e.target.value), 300);
        });

        // Filter buttons
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e.target.dataset.filter));
        });

        // Color buttons
        this.colorBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.selectColor(e.target));
        });

        // Modal buttons
        this.confirmDeleteBtn.addEventListener('click', () => this.confirmDelete());
        this.cancelDeleteBtn.addEventListener('click', () => this.closeDeleteModal());

        // Select first color by default
        this.colorBtns[0]?.click();
    }

    // ES6 Arrow Function: Handle save note
    handleSaveNote = () => {
        const { titleInput, contentInput, colorInput } = this;
        const title = titleInput.value.trim();
        const content = contentInput.value.trim();
        const color = colorInput.value;

        // Validation
        if (!title || !content) {
            this.showToast('Please fill in title and content', 'error');
            return;
        }

        try {
            if (this.noteManager.currentEditingId) {
                // Update existing note
                this.noteManager.updateNote(
                    this.noteManager.currentEditingId,
                    title,
                    content,
                    color
                );
                this.showEditStatus('Note updated successfully!');
                this.showToast('✅ Note updated!', 'success');
                this.noteManager.currentEditingId = null;
            } else {
                // Create new note
                this.noteManager.addNote(title, content, color);
                this.showToast('✅ Note created!', 'success');
            }

            this.clearForm();
            this.renderNotes();
            this.updateStats();
        } catch (error) {
            console.error('Error saving note:', error);
            this.showToast('❌ Error saving note', 'error');
        }
    }

    // ES6 Arrow Function: Handle search
    handleSearch = (query) => {
        if (!query.trim()) {
            // If search is empty, apply current filter
            this.renderNotes();
            this.searchResultsSpan.textContent = '';
            return;
        }

        // Search notes
        const results = this.noteManager.searchNotes(query);
        this.renderNotesFromArray(results);

        // Update search results count
        this.searchResultsSpan.textContent = results.length === 0
            ? 'No results found'
            : `Found: ${results.length} note${results.length !== 1 ? 's' : ''}`;
    }

    // ES6 Arrow Function: Handle filter
    handleFilter = (filter) => {
        this.currentFilter = filter;

        // Update active button using forEach with arrow function
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        this.renderNotes();
        this.searchResultsSpan.textContent = '';
    }

    // ES6 Arrow Function: Select color
    selectColor = (btn) => {
        // Remove active class from all buttons using forEach and arrow function
        this.colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.colorInput.value = btn.dataset.color;
    }

    // Render notes based on current filter
    renderNotes = () => {
        // ES6 destructuring and switch with arrow functions
        const { notes, filter } = (() => {
            const baseNotes = this.noteManager.notes;
            const filterMap = {
                'all': () => baseNotes,
                'recent': () => this.noteManager.getRecentNotes(),
                'alphabetical': () => this.noteManager.getAlphabeticalNotes()
            };
            return {
                notes: filterMap[this.currentFilter]?.() || baseNotes,
                filter: this.currentFilter
            };
        })();

        this.renderNotesFromArray(notes);
    }

    // ES6 Arrow Function: Render notes from array
    renderNotesFromArray = (notes) => {
        if (notes.length === 0) {
            this.notesList.innerHTML = '<p class="no-notes">No notes yet. Create one to get started! ✨</p>';
            return;
        }

        // ES6: Using map to create HTML for each note
            this.notesList.innerHTML = notes.map(note => this.createNoteHTML(note)).join('');

        // Add event listeners to note actions using arrow functions
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const noteId = btn.dataset.id;
                this.editNote(noteId);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const noteId = btn.dataset.id;
                this.showDeleteModal(noteId);
            });
        });

        // Open full note view when clicking the card
        document.querySelectorAll('.note-card').forEach(card => {
            card.addEventListener('click', () => {
                const noteId = card.dataset.id;
                this.showViewModal(noteId);
            });
        });
    }

    // Create HTML for a single note
    createNoteHTML = (note) => {
        // ES6 destructuring of note properties
        const { id, title, content, color, getFormattedDate } = note;
        const preview = content.substring(0, 100) + (content.length > 100 ? '...' : '');

        return `
            <div class="note-card" data-id="${id}" style="background-color: ${color};">
                <div class="note-header">
                    <h3 class="note-title">${this.escapeHTML(title)}</h3>
                    <span class="note-date">${getFormattedDate()}</span>
                </div>
                <p class="note-content">${this.escapeHTML(preview)}</p>
                <div class="note-actions">
                    <button class="note-btn edit-btn" data-id="${id}">✏️ Edit</button>
                    <button class="note-btn delete-btn" data-id="${id}">🗑️ Delete</button>
                </div>
            </div>
        `;
    }

    // Show the view modal with full note content
    showViewModal = (id) => {
        const note = this.noteManager.findNoteById(id);
        if (!note) return;
        // Lazily get modal elements if not present
        if (!this.viewModal) {
            this.viewModal = document.getElementById('viewModal');
            this.viewTitle = document.getElementById('viewTitle');
            this.viewContent = document.getElementById('viewContent');
            this.viewDate = document.getElementById('viewDate');
            this.viewEditBtn = document.getElementById('viewEditBtn');
            this.viewDeleteBtn = document.getElementById('viewDeleteBtn');
            this.viewCloseBtn = document.getElementById('viewCloseBtn');

            // Close button
            this.viewCloseBtn.addEventListener('click', () => this.closeViewModal());
        }

        this.viewTitle.textContent = note.title;
        this.viewDate.textContent = note.getFormattedDate();
        this.viewContent.textContent = note.content;
        this.viewModal.classList.add('show');

        // Edit from modal
        this.viewEditBtn.onclick = (e) => {
            e.stopPropagation();
            this.closeViewModal();
            this.editNote(id);
        };

        // Delete from modal
        this.viewDeleteBtn.onclick = (e) => {
            e.stopPropagation();
            this.closeViewModal();
            this.showDeleteModal(id);
        };
    }

    closeViewModal = () => {
        if (this.viewModal) this.viewModal.classList.remove('show');
    }

    // Escape HTML to prevent XSS
    escapeHTML = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ES6 Arrow Function: Edit note
    editNote = (id) => {
        const note = this.noteManager.findNoteById(id);
        if (!note) return;

        // ES6 destructuring to get note properties
        const { title, content, color } = note;

        this.titleInput.value = title;
        this.contentInput.value = content;
        this.colorInput.value = color;

        // Update color button selection
        this.colorBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.color === color);
        });

        this.noteManager.currentEditingId = id;
        this.saveBtn.textContent = '💾 Update Note';
        this.titleInput.focus();
        this.showEditStatus(`Editing: "${title}"`);
    }

    // Clear the form
    clearForm = () => {
        this.titleInput.value = '';
        this.contentInput.value = '';
        this.colorInput.value = '#FFE5E5';
        this.noteManager.currentEditingId = null;
        this.saveBtn.textContent = '💾 Save Note';
        this.editStatus.classList.remove('show');
    }

    // Show delete confirmation modal
    showDeleteModal = (id) => {
        this.pendingDeleteId = id;
        this.deleteModal.classList.add('show');
    }

    // Close delete modal
    closeDeleteModal = () => {
        this.deleteModal.classList.remove('show');
        this.pendingDeleteId = null;
    }

    // Confirm deletion
    confirmDelete = () => {
        if (this.pendingDeleteId) {
            this.noteManager.deleteNote(this.pendingDeleteId);
            this.showToast('🗑️ Note deleted!', 'success');
            this.renderNotes();
            this.updateStats();
            this.closeDeleteModal();
        }
    }

    // Update statistics using ES6 destructuring
    updateStats = () => {
        const { totalNotes } = this.noteManager.getStats();
        this.totalNotesSpan.textContent = `Total: ${totalNotes}`;
    }

    // Show toast notification
    showToast = (message, type = 'info') => {
        this.toast.textContent = message;
        this.toast.className = `toast show ${type}`;

        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }

    // Show edit status
    showEditStatus = (message) => {
        this.editStatus.textContent = message;
        this.editStatus.classList.add('show');

        setTimeout(() => {
            this.editStatus.classList.remove('show');
        }, 5000);
    }
}

// ========== Application Initialization ==========
document.addEventListener('DOMContentLoaded', () => {
    // ES6 Destructuring: Get all DOM elements
    const {
        noteTitle,
        noteContent,
        noteColor,
        saveBtn,
        clearBtn,
        searchInput,
        notesList,
        totalNotes,
        searchResults,
        filterBtns,
        deleteModal,
        confirmDeleteBtn,
        cancelDeleteBtn,
        toast,
        editStatus
    } = (() => {
        // Use destructuring assignment to get elements from DOM
        return {
            noteTitle: document.getElementById('noteTitle'),
            noteContent: document.getElementById('noteContent'),
            noteColor: document.getElementById('noteColor'),
            saveBtn: document.getElementById('saveBtn'),
            clearBtn: document.getElementById('clearBtn'),
            searchInput: document.getElementById('searchInput'),
            notesList: document.getElementById('notesList'),
            totalNotes: document.getElementById('totalNotes'),
            searchResults: document.getElementById('searchResults'),
            filterBtns: document.querySelectorAll('.filter-btn'),
            deleteModal: document.getElementById('deleteModal'),
            confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
            cancelDeleteBtn: document.getElementById('cancelDeleteBtn'),
            toast: document.getElementById('toast'),
            editStatus: document.getElementById('editStatus')
        };
    })();

    // Initialize the UI Manager
    const uiManager = new UIManager({
        titleInput: noteTitle,
        contentInput: noteContent,
        colorInput: noteColor,
        saveBtn,
        clearBtn,
        searchInput,
        notesList,
        totalNotesSpan: totalNotes,
        searchResultsSpan: searchResults,
        filterBtns,
        colorBtns: document.querySelectorAll('.color-btn'),
        deleteModal,
        confirmDeleteBtn,
        cancelDeleteBtn,
        toast,
        editStatus
    });

    // Start the application
    uiManager.initialize();

    // Optional: Log application info
    console.log('📝 Online Notes Management System Initialized');
    console.log('Features: Create, Edit, Delete, Color, Search');
    console.log('ES6 Features Used: Classes, Arrow Functions, Destructuring, Array Methods');
});
