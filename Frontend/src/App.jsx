
import React, { useEffect, useState } from 'react';

import {
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams
} from 'react-router-dom';

import {
  Clapperboard,
  Bell,
  MoreHorizontal,
  Search,
  LogOut,
  UserRound,
  Settings,
  Eye,
  Star,
  ArrowUpRight,
  Play,
  X
} from 'lucide-react';

import api, { poster } from './api.js';

const VERDICTS = [
  'Skip',
  'Meh',
  'Timepass',
  'Go for it',
  'Peak'
];

// ==========================================
// MOVIE CARD
// ==========================================

function MovieCard({ movie }) {
  return (
    <Link className="movie-card" to={`/movie/${movie.id}`}>
      <img
        src={poster(movie.poster_path)}
        alt={movie.title}
      />

      <b>{movie.title}</b>

      <small>
        {(movie.release_date || '').slice(0, 4)}
        {' · '}★ {Number(movie.vote_average || 0).toFixed(1)}
      </small>
    </Link>
  );
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('framex_user') || 'null')
  );

  const [menu, setMenu] = useState(false);
  const [notice, setNotice] = useState('');

  const nav = useNavigate();

  const logout = () => {
    localStorage.removeItem('framex_token');
    localStorage.removeItem('framex_user');

    setUser(null);
    setMenu(false);
    nav('/');
  };

  return (
    <>
      {/* FLOATING NAVBAR */}

      <header className="topbar new-navbar">

        <Link className="brand" to="/">
          <span className="brand-icon">
            <Clapperboard />
          </span>
          FRAME <i>X</i>
        </Link>

        <nav className="navbar-links">

          <NavLink to="/" end>
            Home
          </NavLink>

          <NavLink to="/community">
            Community
          </NavLink>

          <NavLink to="/indian-trending">
            Indian Trending
          </NavLink>

          {user && (
            <>
              <NavLink to="/watched">
                Watched
              </NavLink>

              <NavLink to="/reviews">
                Reviews
              </NavLink>

            </>
          )}

        </nav>

        <div className="navbar-actions">

          <button
            type="button"
            className="navbar-search-button"
            title="Search movies"
            aria-label="Search movies"
            onClick={() => nav('/discover')}
          >
            <Search size={23} strokeWidth={2.5} />
          </button>

          {user ? (
            <>
              <button
                className="navbar-login"
                title="Notifications"
                onClick={() =>
                  setNotice('You are all caught up.')
                }
              >
                <Bell size={17} />
              </button>

              <Link
                to="/profile"
                className="navbar-signup"
              >
                {user.username}
              </Link>

              <button
                className="navbar-menu-button"
                onClick={() => setMenu(!menu)}
                aria-label="Open account menu"
              >
                <MoreHorizontal size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-login">
                Log in
              </Link>

              <Link
                to="/login"
                className="navbar-signup"
              >
                Sign Up
              </Link>
            </>
          )}

          {menu && user && (
            <div className="dropdown navbar-dropdown">

              <Link
                to="/profile"
                onClick={() => setMenu(false)}
              >
                <UserRound size={15} />
                My Profile
              </Link>

              <Link
                to="/reviews"
                onClick={() => setMenu(false)}
              >
                <Star size={15} />
                My Reviews
              </Link>

              <Link
                to="/settings"
                onClick={() => setMenu(false)}
              >
                <Settings size={15} />
                Settings
              </Link>

              <button onClick={logout}>
                <LogOut size={15} />
                Log Out
              </button>

            </div>
          )}

        </div>

      </header>

      {notice && (
        <div
          className="toast"
          onClick={() => setNotice('')}
        >
          {notice} ×
        </div>
      )}

      {/* PAGE ROUTES */}

      <main>
        <Routes>

          <Route path="/" element={<Home />} />

          <Route path="/discover" element={<Discover />} />

          <Route
            path="/indian-trending"
            element={<IndianTrending />}
          />

          <Route
            path="/community"
            element={<Community user={user} />}
          />

          <Route
            path="/login"
            element={<Auth onAuth={setUser} />}
          />

          <Route
            path="/movie/:id"
            element={<MovieDetail user={user} />}
          />

          <Route
            path="/watched"
            element={<Watched user={user} />}
          />

          <Route
            path="/reviews"
            element={<Reviews user={user} />}
          />

          <Route
            path="/profile"
            element={<Profile user={user} />}
          />

          <Route
            path="/settings"
            element={<SettingsPage logout={logout} />}
          />

          <Route path="*" element={<Home />} />

        </Routes>
      </main>

      <footer>
        © 2026 FRAME X · YOUR VERDICT. YOUR FRAME. ·
        Movie data provided by TMDB.
      </footer>
    </>
  );
}

// ==========================================
// HOME PAGE
// ==========================================

function Home() {
  const [movies, setMovies] = useState([]);
  const [popular, setPopular] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/movies/trending'),
      api.get('/movies/popular')
    ])
      .then(([a, b]) => {
        setMovies(a.data.results || []);
        setPopular(b.data.results || []);
      })
      .catch(e => {
        setError(
          e.response?.data?.message ||
          'Could not load movies. Check the backend and TMDB token.'
        );
      });
  }, []);

  const hero = movies[0] || popular[0];

  return (
    <>
      <section
        className="hero"
        style={
          hero?.backdrop_path
            ? {
                backgroundImage: `
                  linear-gradient(
                    90deg,
                    #08060c 0%,
                    rgba(8,6,12,.82) 55%,
                    rgba(8,6,12,.25)
                  ),
                  url(https://image.tmdb.org/t/p/original${hero.backdrop_path})
                `
              }
            : {}
        }
      >

        <span className="eyebrow">
          THE MOVIE COMMUNITY
        </span>

        <h1>
          YOUR VERDICT.
          <br />
          <em>YOUR FRAME.</em>
        </h1>

        <p>
          Movies hit different when you have people to talk
          about them with. Find your next watch and drop your
          honest verdict.
        </p>

        <Link className="primary-button" to="/discover">
          Explore movies
          <ArrowUpRight size={16} />
        </Link>

        {hero && (
          <div className="hero-movie">
            NOW TRENDING · {hero.title}
          </div>
        )}

      </section>

      {error && <p className="error">{error}</p>}

      <MovieSection
        title="Trending this week"
        movies={movies}
      />

      <MovieSection
        title="Popular right now"
        movies={popular}
      />
    </>
  );
}

// ==========================================
// MOVIE SECTION
// ==========================================

function MovieSection({ title, movies }) {
  return (
    <section className="section">

      <div className="section-head">
        <h2>{title}</h2>

        <Link to="/discover">
          Explore all ↗
        </Link>
      </div>

      <div className="movie-grid">
        {movies.slice(0, 12).map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
          />
        ))}
      </div>

    </section>
  );
}

// ==========================================
// DISCOVER
// ==========================================

function Discover() {
  const [q, setQ] = useState('');
  const [movies, setMovies] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      setBusy(true);

      api.get(
        q
          ? `/movies/search?q=${encodeURIComponent(q)}`
          : '/movies/popular'
      )
        .then(r => {
          if (active) {
            setMovies(r.data.results || []);
          }
        })
        .catch(() => {
          if (active) setMovies([]);
        })
        .finally(() => {
          if (active) setBusy(false);
        });

    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [q]);

  return (
    <section className="section">

      <h1>Discover movies</h1>

      <div className="search">
        <Search />

        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search a movie, title or obsession…"
        />
      </div>

      {busy && <p>Searching…</p>}

      <div className="movie-grid">
        {movies.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
          />
        ))}
      </div>

    </section>
  );
}

// ==========================================
// INDIAN TRENDING
// ==========================================

function IndianTrending() {
  const [movies, setMovies] = useState([]);
  const [busy, setBusy] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const languages = [
    { code: 'all', label: 'All India' },
    { code: 'hi', label: 'Bollywood · Hindi' },
    { code: 'ta', label: 'Tamil' },
    { code: 'te', label: 'Telugu' },
    { code: 'ml', label: 'Malayalam' },
    { code: 'kn', label: 'Kannada' },
    { code: 'mr', label: 'Marathi' },
    { code: 'bn', label: 'Bengali' },
    { code: 'pa', label: 'Punjabi' }
  ];

  useEffect(() => {
    let active = true;
    setBusy(true);
    setError('');
    setMovies([]);
    setPage(1);
    setTotalPages(1);

    const languageQuery = selectedLanguage === 'all'
      ? ''
      : `&language=${encodeURIComponent(selectedLanguage)}`;

    api.get(`/movies/indian-trending?page=1${languageQuery}`)
      .then(response => {
        if (!active) return;
        setMovies(response.data.results || []);
        setPage(Number(response.data.page) || 1);
        setTotalPages(Number(response.data.total_pages) || 1);
      })
      .catch(requestError => {
        if (!active) return;
        setError(
          requestError.response?.data?.message ||
          'Could not load trending Indian movies.'
        );
      })
      .finally(() => {
        if (active) setBusy(false);
      });

    return () => { active = false; };
  }, [selectedLanguage]);

  const loadMore = async () => {
    if (loadingMore || busy || page >= totalPages) return;

    const nextPage = page + 1;
    setLoadingMore(true);
    setError('');

    try {
      const languageQuery = selectedLanguage === 'all'
        ? ''
        : `&language=${encodeURIComponent(selectedLanguage)}`;

      const response = await api.get(
        `/movies/indian-trending?page=${nextPage}${languageQuery}`
      );
      const nextMovies = response.data.results || [];

      setMovies(current => {
        const existingIds = new Set(current.map(movie => movie.id));
        return [...current, ...nextMovies.filter(movie => !existingIds.has(movie.id))];
      });
      setPage(Number(response.data.page) || nextPage);
      setTotalPages(Number(response.data.total_pages) || totalPages);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        'Could not load more movies. Please try again.'
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const selectedLabel = languages.find(
    language => language.code === selectedLanguage
  )?.label || 'All India';

  return (
    <section className="section indian-trending-page">
      <span className="eyebrow">MADE IN INDIA · MADE FOR CINEMA LOVERS</span>
      <h1>Indian Trending</h1>
      <p>Discover what's making noise across Indian cinema right now.</p>

      <div className="indian-language-filters" aria-label="Filter Indian movies by language">
        {languages.map(language => (
          <button
            key={language.code}
            type="button"
            className={`indian-language-filter ${selectedLanguage === language.code ? 'active' : ''}`}
            onClick={() => setSelectedLanguage(language.code)}
            aria-pressed={selectedLanguage === language.code}
            disabled={busy || loadingMore}
          >
            {language.label}
          </button>
        ))}
      </div>

      <div className="indian-trending-results-heading">
        <h2>{selectedLabel} Movies</h2>
        {!busy && !error && <span>{movies.length} movies loaded</span>}
      </div>

      {busy && <p className="loading">Loading Indian movies…</p>}
      {error && <p className="error">{error}</p>}

      {!busy && !error && movies.length === 0 && (
        <p>No movies were returned for this language right now.</p>
      )}

      <div className="movie-grid">
        {movies.map(movie => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      {!busy && !error && movies.length > 0 && (
        <div className="indian-load-more-wrap">
          {page < totalPages ? (
            <button
              type="button"
              className="primary-button indian-load-more"
              onClick={loadMore}
              disabled={loadingMore}
            >
              {loadingMore ? 'Loading movies…' : 'Load More Movies'}
            </button>
          ) : (
            <p className="indian-end-message">You've reached the end of the results.</p>
          )}
        </div>
      )}
    </section>
  );
}

// ==========================================
// LOGIN / REGISTER
// ==========================================

function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: ''
  });

  const [error, setError] = useState('');

  const nav = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setError('');

    try {
      const r = await api.post(`/auth/${mode}`, form);

      localStorage.setItem(
        'framex_token',
        r.data.token
      );

      localStorage.setItem(
        'framex_user',
        JSON.stringify(r.data.user)
      );

      onAuth(r.data.user);
      nav('/');

    } catch (e) {
      setError(
        e.response?.data?.message ||
        'Authentication failed.'
      );
    }
  };

  return (
    <form className="auth box" onSubmit={submit}>

      <span className="eyebrow">
        WELCOME TO FRAME X
      </span>

      <h1>
        {mode === 'login'
          ? 'Log in'
          : 'Create account'}
      </h1>

      {mode === 'register' && (
        <input
          required
          placeholder="Username"
          value={form.username}
          onChange={e =>
            setForm({
              ...form,
              username: e.target.value
            })
          }
        />
      )}

      <input
        required
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={e =>
          setForm({
            ...form,
            email: e.target.value
          })
        }
      />

      <input
        required
        minLength="6"
        type="password"
        placeholder="Password (6+ characters)"
        value={form.password}
        onChange={e =>
          setForm({
            ...form,
            password: e.target.value
          })
        }
      />

      {error && <p className="error">{error}</p>}

      <button className="primary-button">
        {mode === 'login' ? 'Log in' : 'Sign up'}
      </button>

      <button
        type="button"
        className="text-button"
        onClick={() =>
          setMode(
            mode === 'login' ? 'register' : 'login'
          )
        }
      >
        {mode === 'login'
          ? 'New here? Create an account'
          : 'Already have an account? Log in'}
      </button>

    </form>
  );
}

// ==========================================
// MOVIE DETAILS
// ==========================================

function MovieDetail({ user }) {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [trailer, setTrailer] = useState(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [trailerLoading, setTrailerLoading] = useState(true);
  const [verdict, setVerdict] = useState('');
  const [comment, setComment] = useState('');
  const [poll, setPoll] = useState({ totalVotes: 0, results: [] });
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState('');
  const [loadingPoll, setLoadingPoll] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPoll = async () => {
    setLoadingPoll(true);
    try {
      const response = await api.get(`/user/poll/${id}`);
      setPoll(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load community poll.');
    } finally {
      setLoadingPoll(false);
    }
  };

  const loadComments = async () => {
    try {
      const response = await api.get(`/user/comments/${id}`);
      setComments(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load comments.');
    }
  };

  useEffect(() => {
    let active = true;
    setMovie(null);
    setTrailer(null);
    setTrailerOpen(false);
    setTrailerLoading(true);
    setMessage('');
    setVerdict('');
    setComment('');
    setComments([]);

    api.get(`/movies/${id}`)
      .then(response => { if (active) setMovie(response.data); })
      .catch(error => {
        if (active) setMessage(error.response?.data?.message || 'Movie could not be loaded.');
      });

    api.get(`/movies/${id}/trailer`)
      .then(response => { if (active) setTrailer(response.data?.trailer || null); })
      .catch(error => console.error('Trailer loading error:', error))
      .finally(() => { if (active) setTrailerLoading(false); });

    loadPoll();
    loadComments();
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (!trailerOpen) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape') setTrailerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [trailerOpen]);

  const watched = async () => {
    if (!user) return setMessage('Log in to save watched movies.');
    try {
      await api.post('/user/watched', {
        movieId: movie.id,
        movieTitle: movie.title,
        posterPath: movie.poster_path
      });
      setMessage('Added to your watched collection.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not save watched movie.');
    }
  };

  const submitVoteAndComment = async () => {
    if (!user) return setMessage('Log in to vote and comment.');
    if (!verdict) return setMessage('Choose a verdict before submitting.');
    if (comment.trim().length > 2000) return setMessage('Comment must be 2,000 characters or fewer.');

    setSaving(true);
    setMessage('');
    try {
      await api.post('/user/reviews', {
        movieId: movie.id,
        movieTitle: movie.title,
        posterPath: movie.poster_path,
        verdict,
        body: comment.trim()
      });
      setComment('');
      setMessage('Your vote and comment have been saved.');
      await Promise.all([loadPoll(), loadComments()]);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not submit your vote.');
    } finally {
      setSaving(false);
    }
  };

  if (!movie) return <p className="loading">{message || 'LOADING THE PLOT…'}</p>;

  const backdrop = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : poster(movie.poster_path);
  const director = movie.credits?.crew?.find(person => person.job === 'Director')?.name;

  return (
    <div className="movie-detail-page">
      <section className="movie-trailer-hero" style={{ backgroundImage: `linear-gradient(0deg, #08060c 0%, rgba(8,6,12,.78) 38%, rgba(8,6,12,.16) 100%), url("${backdrop}")` }}>
        {trailer ? (
          <button className="trailer-play-button" onClick={() => setTrailerOpen(true)} aria-label="Play movie trailer">
            <Play fill="currentColor" size={30} />
          </button>
        ) : (
          <div className="trailer-unavailable">
            {trailerLoading ? 'LOADING TRAILER…' : 'TRAILER NOT AVAILABLE'}
          </div>
        )}

        <div className="trailer-bottom-content">
          <div className="trailer-movie-info">
            <span className="eyebrow">MOVIE EXPERIENCE</span>
            <h1>{movie.title}</h1>
            <p>
              {movie.release_date?.slice(0, 4) || 'Release date unavailable'}
              {' · '}{movie.runtime ? `${movie.runtime} min` : 'Movie'}
              {' · '}★ {Number(movie.vote_average || 0).toFixed(1)}
            </p>
            <button className="secondary-button" onClick={watched}>
              <Eye size={16} /> Mark as watched
            </button>
          </div>
        </div>
        <span className="trailer-label">OFFICIAL MOVIE TRAILER</span>
      </section>

      {trailerOpen && trailer && (
        <div className="trailer-modal" onClick={() => setTrailerOpen(false)} role="presentation">
          <div className="trailer-modal-content" onClick={event => event.stopPropagation()}>
            <button className="trailer-close" onClick={() => setTrailerOpen(false)} aria-label="Close trailer">
              <X size={22} />
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${encodeURIComponent(trailer.key)}?autoplay=1&rel=0`}
              title={`${movie.title} official trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      )}

      <section className="movie-detail-layout">
        <div className="movie-detail-left">
          <span className="eyebrow">THE MOVIE FILE</span>
          <div className="movie-detail-intro movie-detail-intro-stacked">
            <img
              className="movie-detail-poster"
              src={poster(movie.poster_path)}
              alt={`${movie.title} poster`}
            />
            <div className="movie-detail-copy">
              <h1>{movie.title}</h1>
              <p className="movie-meta-line">
                {movie.release_date || 'Release date unavailable'}
                {' · '}★ {Number(movie.vote_average || 0).toFixed(1)}
                {movie.runtime ? ` · ${movie.runtime} min` : ''}
              </p>
              <p className="movie-overview">{movie.overview || 'No synopsis is available for this movie.'}</p>
              <div className="movie-extra-info">
                <p><strong>Director:</strong> {director || 'Not available'}</p>
                <p><strong>Language:</strong> {movie.original_language?.toUpperCase() || 'N/A'}</p>
                <p><strong>Country:</strong> {movie.production_countries?.map(country => country.name).join(', ') || 'N/A'}</p>
              </div>
              <button className="secondary-button" onClick={watched}>
                <Eye size={16} /> Mark as watched
              </button>
            </div>
          </div>
        </div>

        <aside className="movie-review-right">
          <div className="box community-poll">
            <div className="poll-heading">
              <div>
                <span className="eyebrow">FRAME X COMMUNITY</span>
                <h2>What's the verdict?</h2>
                <p>Vote for this movie and see what the community thinks.</p>
              </div>
              <div className="poll-total">
                <strong>{poll.totalVotes}</strong><span>votes</span>
              </div>
            </div>

            <div className="poll-options">
              {VERDICTS.map(option => {
                const result = poll.results.find(item => item.verdict === option);
                const votes = result?.votes || 0;
                const percentage = result?.percentage || 0;
                return (
                  <button
                    type="button"
                    key={option}
                    className={`poll-option ${verdict === option ? 'selected' : ''}`}
                    onClick={() => setVerdict(option)}
                    aria-pressed={verdict === option}
                  >
                    <span className="poll-option-top">
                      <span className="poll-option-name">{option}</span>
                      <span className="poll-option-count">
                        {loadingPoll ? 'Loading…' : `${percentage}% · ${votes} votes`}
                      </span>
                    </span>
                    <span className="poll-track">
                      <span className="poll-fill" style={{ width: `${percentage}%` }} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="poll-comment-area">
              <h3>What's your take?</h3>
              <textarea
                rows="4"
                maxLength={2000}
                placeholder="Write a comment about this movie… (optional)"
                value={comment}
                onChange={event => setComment(event.target.value)}
              />
              <div className="poll-comment-footer">
                <span>{comment.length}/2000</span>
                <button
                  className="primary-button"
                  onClick={submitVoteAndComment}
                  disabled={saving || loadingPoll || !verdict}
                >
                  {saving ? 'Submitting…' : 'Submit vote & comment'}
                </button>
              </div>
              {!user && <p className="poll-hint">Log in to vote or post a comment. Community comments are public.</p>}
              {message && <p className="poll-message">{message}</p>}
            </div>
          </div>

          <section className="community-comments">
            <div className="section-head">
              <h2>Community comments</h2>
              <span>{comments.length} comments</span>
            </div>
            {comments.length === 0 ? (
              <div className="box comments-empty">No comments yet. Be the first to share your take.</div>
            ) : (
              <div className="comment-list">
                {comments.map(item => (
                  <article className="box community-comment" key={item.id}>
                    <div className="comment-meta">
                      <strong>@{item.username}</strong>
                      <small>{item.verdict}</small>
                    </div>
                    <p>{item.body}</p>
                    <time>{new Date(item.created_at).toLocaleDateString()}</time>
                  </article>
                ))}
              </div>
            )}
          </section>
        </aside>
      </section>
    </div>
  );
}

// ==========================================
// WATCHED MOVIES
// ==========================================

function Watched({ user }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;

    api.get('/user/watched')
      .then(r => setRows(r.data))
      .catch(e => {
        setError(
          e.response?.data?.message ||
          'Could not load watched list.'
        );
      });

  }, [user]);

  if (!user) {
    return (
      <p className="box">
        Log in to see your watched movies.
      </p>
    );
  }

  return (
    <section className="section">

      <h1>Your watched movies</h1>

      {error && <p className="error">{error}</p>}

      <div className="movie-grid">
        {rows.map(movie => (
          <Link
            className="movie-card"
            to={`/movie/${movie.movie_id}`}
            key={movie.id}
          >
            <img
              src={poster(
                movie.poster_path || movie.movie_poster
              )}
              alt={movie.movie_title}
            />

            <b>{movie.movie_title}</b>
          </Link>
        ))}
      </div>

      {!rows.length && !error && (
        <p>
          Your watch history is waiting.
          Discover a movie and mark it watched.
        </p>
      )}

    </section>
  );
}

// ==========================================
// REVIEWS
// ==========================================

function Reviews({ user }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadReviews = async () => {
    try {
      const response = await api.get('/user/reviews');
      setRows(response.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Could not load your reviews.');
    }
  };

  useEffect(() => {
    if (user) loadReviews();
  }, [user]);

  const deleteReview = async reviewId => {
    if (!window.confirm('Delete this review and remove its vote from the community poll?')) return;

    setBusyId(reviewId);
    setError('');
    try {
      await api.delete(`/user/reviews/${reviewId}`);
      setRows(current => current.filter(row => row.id !== reviewId));
    } catch (error) {
      setError(error.response?.data?.message || 'Could not delete this review.');
    } finally {
      setBusyId(null);
    }
  };

  if (!user) {
    return <p className="box">Log in to see your reviews.</p>;
  }

  return (
    <section className="section">
      <h1>Your verdict history</h1>
      {error && <p className="error">{error}</p>}

      <div className="review-list">
        {rows.map(r => (
          <article className="box review-card" key={r.id}>
            <div className="review-card-content">
              <div>
                <Link to={`/movie/${r.movie_id}`}>
                  <b>{r.movie_title}</b>
                </Link>
                <span className="verdict-tag">{r.verdict}</span>
              </div>
              {r.body && <p>{r.body}</p>}
              <small className="review-date">
                {r.created_at ? new Date(r.created_at).toLocaleDateString() : ''}
              </small>
            </div>
            <button
              type="button"
              className="danger-button"
              onClick={() => deleteReview(r.id)}
              disabled={busyId === r.id}
            >
              {busyId === r.id ? 'Deleting…' : 'Delete review'}
            </button>
          </article>
        ))}
      </div>

      {!rows.length && !error && <p>No verdicts yet. Go make some noise.</p>}
    </section>
  );
}

// ==========================================
// COMMUNITY ACTIVITY FEED
// ==========================================

function Community({ user }) {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadActivity = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/user/activity');
      setActivity(response.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Could not load community activity.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
  }, []);

  const deleteReview = async reviewId => {
    if (!window.confirm('Delete your review and remove its vote from the poll?')) return;

    setBusyId(reviewId);
    setError('');
    try {
      await api.delete(`/user/reviews/${reviewId}`);
      setActivity(current => current.filter(item => item.id !== reviewId));
    } catch (error) {
      setError(error.response?.data?.message || 'Could not delete this review.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="section community-page">
      <span className="eyebrow">THE FRAME X CROWD</span>
      <h1>Community feed</h1>
      <p className="community-intro">Fresh verdicts and movie takes from the community.</p>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="loading">LOADING COMMUNITY…</p>
      ) : activity.length === 0 ? (
        <div className="box comments-empty">No activity yet. Be the first to rate a movie.</div>
      ) : (
        <div className="activity-feed">
          {activity.map(item => (
            <article className="box activity-card" key={item.id}>
              <div className="activity-user-row">
                <div className="activity-avatar">
                  {(item.username || '?').charAt(0).toUpperCase()}
                </div>
                <div className="activity-user">
                  <strong>@{item.username}</strong>
                  <span>shared a movie verdict</span>
                </div>
                <time>{item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}</time>
              </div>

              <Link className="activity-movie" to={`/movie/${item.movie_id}`}>
                {item.poster_path && (
                  <img src={poster(item.poster_path)} alt={item.movie_title} />
                )}
                <div>
                  <b>{item.movie_title}</b>
                  <span className="verdict-tag">{item.verdict}</span>
                </div>
              </Link>

              {item.body && <p className="activity-comment">“{item.body}”</p>}

              {user && Number(user.id) === Number(item.user_id) && (
                <div className="activity-actions">
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => deleteReview(item.id)}
                    disabled={busyId === item.id}
                  >
                    {busyId === item.id ? 'Deleting…' : 'Delete your review'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

// ==========================================
// PROFILE
// ==========================================

function Profile({ user }) {
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [watched, setWatched] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;

    Promise.all([
      api.get('/user/profile'),
      api.get('/user/reviews'),
      api.get('/user/watched')
    ])
      .then(([profileRes, reviewsRes, watchedRes]) => {
        setData(profileRes.data);
        setReviews(reviewsRes.data);
        setWatched(watchedRes.data);
      })
      .catch(e => {
        setError(
          e.response?.data?.message ||
          'Could not load your profile.'
        );
      });

  }, [user]);

  const scrollToSection = id => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  if (!user) {
    return (
      <p className="box">
        Log in to see your profile.
      </p>
    );
  }

  return (
    <section className="section profile-page">

      <div className="profile-banner">

        <div className="profile-identity">

          <div className="profile-avatar">
            {user.username?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">

            <span className="eyebrow">
              YOUR FRAME
            </span>

            <h1>@{user.username}</h1>

            <p>
              Movie lover · Building my movie universe.
            </p>

          </div>

        </div>

      </div>

      {error && <p className="error">{error}</p>}

      {/* CLICKABLE STATISTICS */}

      <div className="stats">

        <button
          type="button"
          className="box profile-stat-button"
          onClick={() => scrollToSection('my-verdicts')}
          aria-label="Scroll to My Verdicts"
        >
          <b>{data?.totalReviews ?? '—'}</b>
          <small>Verdicts posted</small>
          <span>View verdicts ↓</span>
        </button>

        <button
          type="button"
          className="box profile-stat-button"
          onClick={() => scrollToSection('watched-movies')}
          aria-label="Scroll to Watched Movies"
        >
          <b>{data?.totalWatched ?? '—'}</b>
          <small>Movies watched</small>
          <span>View collection ↓</span>
        </button>

      </div>

      {/* MY VERDICTS */}

      <div className="section-head" id="my-verdicts">
        <h2>My Verdicts</h2>
        <Link to="/reviews">View all ↗</Link>
      </div>

      {reviews.length > 0 ? (

        <div className="movie-grid">

          {reviews.map(movie => (
            <Link
              className="movie-card"
              to={`/movie/${movie.movie_id}`}
              key={movie.id}
            >

              <img
                src={poster(
                  movie.poster_path || movie.movie_poster
                )}
                alt={movie.movie_title}
              />

              <b>{movie.movie_title}</b>

              <span className="verdict-tag">
                {movie.verdict}
              </span>

              {movie.body && (
                <small>{movie.body}</small>
              )}

            </Link>
          ))}

        </div>

      ) : (
        <p>
          You haven't posted any movie verdicts yet.
        </p>
      )}

      {/* WATCHED MOVIES */}

      <div className="section-head" id="watched-movies">
        <h2>Watched Movies</h2>
        <Link to="/watched">View all ↗</Link>
      </div>

      {watched.length > 0 ? (

        <div className="movie-grid">

          {watched.map(movie => (
            <Link
              className="movie-card"
              to={`/movie/${movie.movie_id}`}
              key={movie.id}
            >

              <img
                src={poster(
                  movie.poster_path || movie.movie_poster
                )}
                alt={movie.movie_title}
              />

              <b>{movie.movie_title}</b>

              <small>Watched</small>

            </Link>
          ))}

        </div>

      ) : (
        <p>Your watched movie collection is empty.</p>
      )}

    </section>
  );
}

// ==========================================
// SETTINGS
// ==========================================

function SettingsPage({ logout }) {
  return (
    <section className="section">

      <h1>Settings</h1>

      <div className="box">
        <h2>Account</h2>

        <p>Manage your FRAME X session.</p>

        <button
          className="secondary-button"
          onClick={logout}
        >
          Log out
        </button>
      </div>

      <div className="box">
        <h2>About</h2>

        <p>
          FRAME X — Your verdict. Your frame.
        </p>
      </div>

    </section>
  );
}

export default App;
