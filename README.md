# AniTrack 🎌

A modern, responsive anime discovery and tracking web application powered by the **AniList GraphQL API** and backed by **Firebase (Auth + Cloud Firestore)**.

🌐 **Live Demo:** [ani-track.netlify.app](https://ani-track.netlify.app/)

---

## ✨ Features

- **🔥 Discover Anime:** Browse curated interactive carousels of Trending, All-Time Popular, and Top Rated anime with live scores, genre tags, and airing metadata.
- **🔍 Real-Time Search & Multi-Filters:** Instant debounced search combined with genre, format (TV, Movie, OVA, etc.), and airing status filtering.
- **📖 In-Depth Anime Details:** Rich details view featuring synopses, studios, release schedules, community scores, character cast & voice actors, related anime, recommendations, star ratings, and a one-click **Share** button (native share sheet or clipboard copy).
- **⚡ Custom Playlists & Watchlist:** Create, rename, delete, share, and import playlists directly from the sidebar (`+` button and 3-dot action menu), with embedded anime maps synced in real time with Cloud Firestore.
- **🔐 Cloud Authentication (Firebase):** Secure email/password and **Google OAuth** sign-in, persistent sessions, and user-isolated Firestore data secured with Firebase Security Rules.
- **🌓 Dynamic Light & Dark Mode:** Handcrafted dual-theme system with high-contrast accessibility and smooth transitions across all components.
- **📂 Collapsible Sidebar:** Space-saving collapsible sidebar with quick playlist icons, accordion views, user profile management, and one-click Sign In / Sign Out access.
- **⌨️ Keyboard Shortcuts:**
  - `Space` — Quick-focus search bar from anywhere.
  - `Escape` — Dismiss modal dialogs and menus.

---

## 🛠️ Tech Stack

- **Frontend Framework:** [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- **Routing:** [React Router](https://reactrouter.com/) (Single Page Application architecture)
- **Backend as a Service:** [Firebase](https://firebase.google.com/) (Authentication, Cloud Firestore, Security Rules)
- **Data Source:** [AniList GraphQL API v2](https://anilist.gitbook.io/anilist-apiv2-docs/)
- **Styling:** CSS Modules (`*.module.css`) with unified design tokens
- **Icons:** [Lucide React](https://lucide.dev/)
- **Deployment:** [Netlify](https://www.netlify.com/) with automated SPA redirects

---

## 🗄️ Firestore Data Structure

```text
users/{uid}/
├── lists/{listId}
│   ├── name: "Watchlist"
│   ├── created_at: <serverTimestamp>
│   └── animes: {
│         "21": { anime_id, anime_title, anime_image }
│       }
└── reviews/{animeId}
    ├── user_id: <uid>
    ├── anime_id: 21
    └── rating: 5

sharedLists/{shareId}
├── name: "Watchlist"
├── animes: { ... }
├── owner_id: <uid>
├── owner_name: "Display Name"
└── created_at: <serverTimestamp>
```

---

## 🗂️ Project Structure

```text
src/
├── components/
│   ├── anime/       # AnimeCard, Review, SearchResults, Carousels, etc.
│   ├── layout/      # SideBar, NavBar, SearchBar, Filter, Box, Main
│   ├── playlist/    # AddToListModal, CreateNewListDialog, PlaylistActionDialogs, ListItem
│   └── ui/          # Reusable Button, List, Loader, ErrorMessage
├── constants/       # Filter options & metadata constants
├── contexts/        # AuthContext, ListContext, WishlistContext, ThemeContext
├── hooks/           # useAuth, useLists, useWishlist, useTheme, useAnimeDetails, useAnimes
├── pages/           # HomePage, LoginPage, AppLayout, AppContent, AnimeDetails, PageNotFound
└── services/        # Firebase app, Auth, and Firestore configuration
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Yearis/AniTrack.git
cd AniTrack
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the project root with your Firebase web app config:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Configure Firebase
1. Enable **Email/Password** and **Google** providers in **Authentication → Sign-in method**.
2. Create a **Cloud Firestore** database and publish security rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /sharedLists/{shareId} {
      allow read: if true;
      allow create: if request.auth != null
                    && request.resource.data.owner_id == request.auth.uid;
      allow update, delete: if request.auth != null
                            && resource.data.owner_id == request.auth.uid;
    }
  }
}
```

### 5. Run the development server
```bash
npm run dev
```

### 6. Build for production
```bash
npm run build
```

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).
