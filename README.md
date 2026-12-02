# 📝 MyBlog App

A modern, responsive full-stack blogging platform where users can create, edit, manage, and explore blog posts. The application provides secure authentication, a rich text editor, image uploads, and a clean, user-friendly interface.

> Built to gain hands-on experience in developing production-ready web applications using modern web technologies.

---

## 📸 Preview

> Add screenshots or a live demo GIF here.

| Home Page | Blog Details |
|-----------|--------------|
| ![Home](./screenshots/home.png) | ![Post](./screenshots/post.png) |

---

## 🚀 Live Demo

**Website:** https://myblogapp-6e62b.web.app

---

## ✨ Features

- 🔐 User Authentication (Sign Up / Login / Logout)
- ✍️ Create, Edit, and Delete blog posts
- 🖼️ Upload featured images for posts
- 📝 Rich Text Editor using TinyMCE
- 📖 Read blogs from all users
- ❤️ Like and save posts
- 🔖 Browse saved posts from the navigation
- 👤 Dashboard showing user's own posts
- 🪪 Editable user profiles with profile photos and bios
- 🔎 Search posts and users, and explore author profiles
- 📰 Browse published posts on user profiles
- 🔍 Clean and responsive UI
- 📱 Mobile-friendly design
- ⚡ Fast loading with Vite
- 🔒 Protected routes for authenticated users

---

## 🛠️ Tech Stack

### Frontend

- React.js
- Vite
- React Router DOM
- Tailwind CSS
- React Hook Form
- TinyMCE Editor

### Backend & Services

- Appwrite
  - Authentication
  - Database
  - Storage

### Deployment

- Firebase Hosting

---

## 📂 Project Structure

```text
src/
│
├── appwrite/
│   ├── auth.js
│   └── config.js
│
├── components/
│   ├── Header/
│   ├── Footer/
│   ├── Button/
│   ├── Input/
│   ├── PostCard/
│   ├── RTE/
│   └── ...
│
├── pages/
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── AddPost.jsx
│   ├── EditPost.jsx
│   ├── Post.jsx
│   └── AllPosts.jsx
│
├── store/
│
├── App.jsx
└── main.jsx
```

---

## ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/santoshdiary/MyBlog-App.git
```

Navigate into the project

```bash
cd MyBlog-App
```

Install dependencies

```bash
npm install
```

Create a `.env` file in the project root and add your Appwrite configuration.

Example:

```env
VITE_APPWRITE_URL=your_appwrite_endpoint
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id
VITE_APPWRITE_COLLECTION_ID=your_collection_id
VITE_APPWRITE_BUCKET_ID=your_bucket_id
VITE_APPWRITE_LIKES_COLLECTION_ID=your_likes_collection_id
VITE_APPWRITE_SAVED_COLLECTION_ID=your_saved_collection_id
VITE_APPWRITE_PROFILE_COLLECTION_ID=your_profile_collection_id
VITE_APPWRITE_FOLLOWS_COLLECTION_ID=your_follows_collection_id
```

Create Likes and Saves collections with string attributes `articleId` and `userId`. Add an `articleId` index for Like counts, a `userId` index to the Saves collection, and a unique composite index on (`articleId`, `userId`) in both collections. Enable document security and grant authenticated users collection-level create access. Like documents are readable by anyone and deletable only by their creator; Save documents are readable and deletable only by their creator. The app applies these document permissions when creating interaction records.

Create a Profile collection with string attributes `userId`, `user_name`, `bio`, and `profile_img`, plus a `userId` index and a full-text index on `user_name`. Enable document security and allow authenticated users to create documents. Profile documents are publicly readable so author avatars can appear on posts; only the owner can edit or delete their document. Public reads also expose each profile's `userId`, `user_name`, and `bio`. The `profile_img` value stores the file ID of the profile photo uploaded to the configured Storage bucket. Ensure the bucket allows authenticated uploads and that its read permissions allow profile photos to be displayed. New signups automatically receive a searchable profile; existing users have missing profiles or names populated when they next open the app or sign in.

Create a Follows collection with string attributes `follower_id` and `following_id`. Add individual indexes for both attributes and a unique composite index on (`follower_id`, `following_id`). Enable document security and allow authenticated users to create documents. Follow documents are publicly readable so follower/following counts can appear on public profiles; the app grants delete permission only to the follower who created each document.

The Posts collection must include a string `userId` attribute containing the author's Appwrite Auth user ID. Add an index covering `userId`, `status`, and `$createdAt` so public profile post listings can filter active posts and sort by creation date. Add a full-text index on `title` in the Posts collection for global post search. Global search queries active posts by title and profiles by `user_name`.

Run the development server

```bash
npm run dev
```

Build for production

```bash
npm run build
```

Preview production build

```bash
npm run preview
```

---

## 📚 What I Learned

During this project, I gained practical experience with:

- Building reusable React components
- Client-side routing with React Router
- State management
- Form validation using React Hook Form
- Rich text editing with TinyMCE
- Authentication workflows
- CRUD operations
- Image uploads and storage
- Integrating Appwrite services
- Deploying applications with Firebase Hosting
- Responsive UI development using Tailwind CSS

---

## 🎯 Future Improvements

- ❤️ Like and reaction system
- 💬 Comment functionality
- 🏷️ Categories and tags
- 📚 Bookmark posts
- 🌙 Dark mode
- 📊 Blog analytics
- 📄 Pagination / Infinite scrolling

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome.

If you'd like to improve this project, feel free to fork the repository and submit a pull request.

---

## 👨‍💻 Author

**Santosh Kumar**

Aspiring Full-Stack (MERN) Developer

GitHub: https://github.com/santoshdiary

LinkedIn: https://www.linkedin.com/in/santosh-kumar-86a087394/

---

## ⭐ Support

If you found this project helpful, consider giving it a ⭐ on GitHub.
