FRAME X
Your verdict. Your frame.

FRAME X is a movie discovery and community-review web application. Users
can explore movies, view movie details and trailers, mark movies as
watched, vote on community verdicts, and share comments.

The project uses TMDB for movie data and a React + Express + MySQL
stack.
Features
- Movie discovery: Browse trending and popular movies.
- Movie search: Search movies by title.
- Movie details: View release information, ratings, overview,
  cast/crew information, and available trailers.
- Indian Trending: Explore Indian cinema with language filters for
  Hindi, Tamil, Telugu, Malayalam, Kannada, Marathi, Bengali, and
  Punjabi.
- Community verdicts: Vote using five verdicts: Skip, Meh,
  Timepass, Go for it, and Peak.
- Community comments: Logged-in users can post comments;
  movie-page comments and poll results are publicly viewable.
- Watched collection: Save movies you have watched.
- User accounts: Register and log in using JWT authentication.
- Profile and review history: View personal watched movies and
  submitted verdicts.
Tech Stack
Frontend
- React
- Vite
- React Router
- Axios
- Lucide React
- CSS
Backend
- Node.js
- Express.js
- JWT authentication
- MySQL
- TMDB API
Project Structure
frame-x-project/
├── Backend/
│   ├── .env
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── db.js
│       ├── auth.js
│       ├── middleware.js
│       ├── movies.js
│       └── user.js
├── Frontend/
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── api.js
│       └── styles.css
└── database/
    └── schema.sql
Requirements
Install the following before running the project:
- Node.js and npm
- MySQL Server
- A TMDB API Read Access Token
Setup
1. Clone the repository
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd frame-x-project
2. Set up the database
1. Start MySQL Server.
2. Open MySQL Workbench or the MySQL command-line client.
3. Run the SQL statements in database/schema.sql.
4. Confirm that the database and tables were created.
If your schema file does not create the database itself, create the
database first and then select it before running the schema.
3. Configure the backend
Create or update Backend/.env with your local configuration. Use the
variable names expected by Backend/src/db.js, Backend/src/auth.js,
and Backend/src/movies.js.

Example template:
PORT=5000
TMDB_READ_ACCESS_TOKEN=your_tmdb_read_access_token
JWT_SECRET=replace_with_a_long_random_secret

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
DB_PORT=3306
Important: The database variable names above are a template. If your
db.js uses different names, keep the names from your code. Never
commit .env or real credentials to GitHub.
4. Install and run the backend
cd Backend
npm install
npm run dev
The backend is expected to run at:
http://localhost:5000
5. Configure and run the frontend
Open a second terminal:
cd Frontend
npm install
npm run dev
The Vite development server will print the local frontend URL, usually:
http://localhost:5173
Make sure Frontend/src/api.js points to the backend API URL:
http://localhost:5000/api
Environment Variables
Keep all secrets in environment variables. Do not publish:
- TMDB Read Access Token
- JWT secret
- MySQL password
- Production database connection credentials
For deployment, configure these values in the hosting provider's
environment-variable settings and update the frontend API base URL to
the deployed backend.
Movie Data
Movie information, posters, backdrops, ratings, and video metadata are
retrieved from The Movie Database (TMDB).

This project is not affiliated with or endorsed by TMDB. Ensure the
required TMDB attribution and branding guidelines are followed.
Community Behaviour
- Visitors can browse movie pages, poll results, and public comments.
- Users must be logged in to submit a verdict and comment.
- A user's movie verdict is associated with that user and movie.
- The personal Reviews page shows the signed-in user's own review
  history.
Before Production Deployment
Before making the application public:
- Use a hosted MySQL database and verify the schema.
- Set a strong, unique JWT secret.
- Store all credentials in the hosting provider's secret/environment
  settings.
- Configure backend CORS to allow only the deployed frontend origin.
- Set the frontend API base URL to the deployed backend.
- Verify authentication, movie search, trailer playback, watched
  collection, voting, and comments on the deployed site.
- Confirm that database backups and appropriate access controls are in
  place.