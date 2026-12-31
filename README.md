# FRAME X 🎬

**Your Verdict. Your Frame.**

FRAME X is a movie discovery and review platform where users can explore movies, share opinions, and see what the community thinks.

## Features

- Discover trending and popular movies.
- Search for movies.
- Explore Indian movies.
- Watch movie trailers.
- Create an account and log in.
- Rate movies using community verdicts.
- Write and view movie reviews.
- Save movies to your watched collection.

## Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Axios

**Backend**
- Node.js
- Express.js
- JWT Authentication

**Database**
- MySQL

**Movie Data**
- TMDB API

## Project Structure

```text
FRAME-X/
├── Backend/
│   ├── src/
│   └── package.json
├── Frontend/
│   ├── src/
│   └── package.json
└── README.md
```

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/AyushKurzadkar7/frame-x.git
cd frame-x
```

### 2. Start the backend

```bash
cd Backend
npm install
npm run dev
```

### 3. Start the frontend

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

## Environment Variables

Configure the required environment variables in your backend `.env` file:

```env
PORT=5000
DB_HOST=your_database_host
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=your_database_name
JWT_SECRET=your_jwt_secret
TMDB_READ_ACCESS_TOKEN=your_tmdb_token
CLIENT_ORIGIN=http://localhost:5173
```

Never upload your `.env` file or expose your API credentials.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: Railway MySQL

## Developer

**Ayush Kurzadkar**

- GitHub: [AyushKurzadkar7](https://github.com/AyushKurzadkar7)
- LinkedIn: [Ayush Kurzadkar](https://www.linkedin.com/in/ayushkurzadkar72)

## Acknowledgement

Movie information and images are provided by [The Movie Database (TMDB)](https://www.themoviedb.org/).

---

**FRAME X — Discover. Watch. Review.**
