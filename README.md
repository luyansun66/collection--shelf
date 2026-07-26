# Knowledge Base 🧠

A personal knowledge repository for collecting, organizing, and revisiting content from across the web. Save posts from Xiaohongshu, YouTube, X (Twitter), and any other platform — tag them, take notes, and never lose a good find again.

> 🌐 **在线访问：** [https://luyansun66.github.io/my-knowledege-base/](https://luyansun66.github.io/my-knowledege-base/)

## ✨ Features

### 📚 Post Collection
- Save links with auto-detected platform (Xiaohongshu / YouTube / X / custom)
- Organize with tags and categories
- Card grid view with thumbnail previews
- Full-text search across titles, tags, and notes

### 📝 Rich Notes
- WYSIWYG editor powered by Quill.js
- Apple Notes-style formatting (headings, bold, italic, lists, code blocks)
- Image upload & paste support (auto-compressed)
- Multiple notes per post

### 🎮 Interactive Experience
- **Mouse-scrubbed background video** — move your mouse to scrub through the hero video
- **Typewriter animation** with vintage typewriter sound effects
- **Swipe to mark read** — swipe left/right on post cards
- **Whoosh sound** on marking posts as read

### 📊 Reading Stats & Motivation
- Personal dashboard: total posts, read/unread counts, weekly reading, monthly notes, streak days
- Read rate progress bar
- Random recommendation modal (20% chance on visit, prioritizes long-unread posts)

### 🏷️ Skills Library
- Separate `/skills` page for curating Claude Code / developer skills
- Categorize by workflow type (Development, Design, AI/ML, etc.)
- Track installation status and add personal notes
- Tag management independent from posts

### 💾 Data Management
- All data stored locally in IndexedDB (no server required)
- Import/Export as JSON (includes posts, skills, settings, and stats)
- Full backup and restore support

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Vue 3 (Composition API) |
| **Build Tool** | Vite |
| **Styling** | CSS (HelveticaNowDisplay fonts + Tailwind CSS) |
| **Database** | IndexedDB via Dexie.js |
| **Rich Text** | Quill.js |
| **Gestures** | Hammer.js |
| **Audio** | Web Audio API |
| **Fonts** | HelveticaNowDisplay (headings) + Inter (body) + Agbalumo (logo) |
| **Deployment** | GitHub Pages (via GitHub Actions) |

## 🗂️ Project Structure

```
bookmark-app/
├── .github/workflows/     # CI/CD deployment
├── public/
│   ├── fonts/             # Custom fonts
│   └── sounds/            # Typewriter sound effect
├── src/
│   ├── components/        # Reusable Vue components
│   │   ├── PostCard.vue       # Post card with swipe gesture
│   │   ├── PostDetail.vue     # Post detail modal with notes
│   │   └── NoteEditor.vue     # Rich text editor
│   ├── composables/       # Shared state & logic
│   │   ├── useStats.js          # Statistics calculations
│   │   ├── useSound.js          # Web Audio API sound effects
│   │   ├── useConfetti.js       # Confetti particle animation
│   │   └── useTypewriterState.js # Cross-route typewriter state
│   ├── views/             # Page-level components
│   │   ├── HeroPage.vue       # Landing page (hero + posts + modals)
│   │   └── SkillsPage.vue     # Skills library
│   ├── router/            # Vue Router config
│   ├── db.js              # IndexedDB data layer
│   ├── main.js            # Application entry
│   └── style.css          # Global styles & font declarations
├── index.html
├── vite.config.js
└── package.json
```

## 🛠️ Development

```bash
# Install dependencies
cd bookmark-app
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📱 Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | **Hero** | Landing page with video background, typewriter animation, post library, and modals for Add Post / Settings |
| `/skills` | **Skills** | Independent skills curation page with category filtering and tag management |

## 🔄 Data Import/Export

Access **Settings** from the navigation bar on the Hero page to:
- **Export** all data (posts, skills, settings, stats) as a JSON file
- **Import** a previously exported JSON backup
- **Clear** all data

## ⚙️ Configuration

| Setting | Location |
|---------|----------|
| Preset tags (posts) | Add Post modal → Manage Tags |
| Preset tags (skills) | Skills page → Add Skill → Manage Tags |
| Preset categories (skills) | Skills page → Add Skill → Manage Tags |

## 🎬 Background Video

The hero section features a mouse-scrubbable background video:
- Move your mouse **left/right** to scrub the video forward/backward
- The video only plays on the Hero page (`/`)
- Scrubbing automatically disables when navigating to other pages

## 📄 License

MIT
