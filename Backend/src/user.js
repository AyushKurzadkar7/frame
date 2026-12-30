import { Router } from 'express';
import pool from './db.js';
import { requireAuth } from './middleware.js';

const router = Router();

const ALLOWED_VERDICTS = [
  'Skip',
  'Meh',
  'Timepass',
  'Go for it',
  'Peak'
];

// ==========================================
// PUBLIC: COMMUNITY POLL RESULTS
// ==========================================

router.get('/poll/:movieId', async (req, res) => {
  try {
    const movieId = Number(req.params.movieId);

    if (!Number.isSafeInteger(movieId) || movieId <= 0) {
      return res.status(400).json({ message: 'Invalid movie ID.' });
    }

    const [rows] = await pool.execute(
      `SELECT verdict, COUNT(*) AS votes
       FROM reviews
       WHERE movie_id = ?
       GROUP BY verdict`,
      [movieId]
    );

    const counts = Object.fromEntries(ALLOWED_VERDICTS.map(verdict => [verdict, 0]));
    for (const row of rows) {
      if (Object.hasOwn(counts, row.verdict)) counts[row.verdict] = Number(row.votes);
    }

    const totalVotes = Object.values(counts).reduce((sum, count) => sum + count, 0);
    const results = ALLOWED_VERDICTS.map(verdict => ({
      verdict,
      votes: counts[verdict],
      percentage: totalVotes ? Math.round((counts[verdict] * 100) / totalVotes) : 0
    }));

    res.json({ movieId, totalVotes, results });
  } catch (error) {
    console.error('Poll error:', error);
    res.status(500).json({ message: 'Could not load community poll.' });
  }
});

// ==========================================
// PUBLIC: COMMENTS FOR A MOVIE
// ==========================================

router.get('/comments/:movieId', async (req, res) => {
  try {
    const movieId = Number(req.params.movieId);
    if (!Number.isSafeInteger(movieId) || movieId <= 0) {
      return res.status(400).json({ message: 'Invalid movie ID.' });
    }

    const [rows] = await pool.execute(
      `SELECT r.id, r.user_id, r.movie_id, r.verdict, r.body, r.created_at, u.username
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.movie_id = ?
         AND r.body IS NOT NULL
         AND TRIM(r.body) <> ''
       ORDER BY r.created_at DESC`,
      [movieId]
    );

    res.json(rows);
  } catch (error) {
    console.error('Comments error:', error);
    res.status(500).json({ message: 'Could not load comments.' });
  }
});

// ==========================================
// PUBLIC: COMMUNITY ACTIVITY FEED
// ==========================================

router.get('/activity', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT r.id, r.user_id, u.username, r.movie_id, r.movie_title,
              r.poster_path, r.verdict, r.body, r.created_at
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       ORDER BY r.created_at DESC
       LIMIT 50`
    );
    res.json(rows);
  } catch (error) {
    console.error('Community activity error:', error);
    res.status(500).json({ message: 'Could not load community activity.' });
  }
});

// ==========================================
// ALL ROUTES BELOW REQUIRE LOGIN
// ==========================================

router.use(requireAuth);

// GET LOGGED-IN USER'S VERDICT HISTORY
router.get('/reviews', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM reviews WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Reviews error:', error);
    res.status(500).json({ message: 'Could not load your verdicts.' });
  }
});

// SUBMIT OR UPDATE VOTE AND COMMENT
router.post('/reviews', async (req, res) => {
  try {
    const { movieId, movieTitle, posterPath, verdict, body = '' } = req.body;
    const id = Number(movieId);
    const title = String(movieTitle || '').trim();
    const comment = String(body || '').trim();

    if (!Number.isSafeInteger(id) || id <= 0 || !title || !ALLOWED_VERDICTS.includes(verdict)) {
      return res.status(400).json({ message: 'Movie details and valid verdict are required.' });
    }
    if (comment.length > 2000) {
      return res.status(400).json({ message: 'Comment must be 2,000 characters or fewer.' });
    }

    await pool.execute(
      `INSERT INTO reviews (user_id, movie_id, movie_title, poster_path, verdict, body)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         movie_title = VALUES(movie_title),
         poster_path = VALUES(poster_path),
         verdict = VALUES(verdict),
         body = VALUES(body)`,
      [req.user.id, id, title, posterPath || null, verdict, comment]
    );
    res.json({ message: 'Your vote and comment have been saved.' });
  } catch (error) {
    console.error('Save vote/comment error:', error);
    res.status(500).json({ message: 'Could not save your vote and comment.' });
  }
});

// DELETE OWN REVIEW (ALSO REMOVES THAT USER'S POLL VOTE)
router.delete('/reviews/:id', async (req, res) => {
  try {
    const reviewId = Number(req.params.id);
    if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({ message: 'Invalid review ID.' });
    }

    const [result] = await pool.execute(
      `DELETE FROM reviews WHERE id = ? AND user_id = ?`,
      [reviewId, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Review not found or you are not authorized to delete it.' });
    }
    res.json({ message: 'Your review and vote have been deleted.' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Could not delete your review.' });
  }
});

// GET WATCHED MOVIES
router.get('/watched', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM watched WHERE user_id = ? ORDER BY watched_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Watched movies error:', error);
    res.status(500).json({ message: 'Could not load watched movies.' });
  }
});

// ADD MOVIE TO WATCHED LIST
router.post('/watched', async (req, res) => {
  try {
    const { movieId, movieTitle, posterPath } = req.body;
    const id = Number(movieId);
    const title = String(movieTitle || '').trim();

    if (!Number.isSafeInteger(id) || id <= 0 || !title) {
      return res.status(400).json({ message: 'Movie details are required.' });
    }

    await pool.execute(
      `INSERT IGNORE INTO watched (user_id, movie_id, movie_title, poster_path)
       VALUES (?, ?, ?, ?)`,
      [req.user.id, id, title, posterPath || null]
    );
    res.json({ message: 'Added to watched.' });
  } catch (error) {
    console.error('Add watched movie error:', error);
    res.status(500).json({ message: 'Could not save watched movie.' });
  }
});

// REMOVE MOVIE FROM WATCHED LIST
router.delete('/watched/:movieId', async (req, res) => {
  try {
    const movieId = Number(req.params.movieId);
    if (!Number.isSafeInteger(movieId) || movieId <= 0) {
      return res.status(400).json({ message: 'Invalid movie ID.' });
    }
    await pool.execute(
      `DELETE FROM watched WHERE user_id = ? AND movie_id = ?`,
      [req.user.id, movieId]
    );
    res.json({ message: 'Removed from watched.' });
  } catch (error) {
    console.error('Remove watched movie error:', error);
    res.status(500).json({ message: 'Could not remove watched movie.' });
  }
});

// PROFILE STATISTICS
router.get('/profile', async (req, res) => {
  try {
    const [[reviews]] = await pool.execute(
      `SELECT COUNT(*) AS count FROM reviews WHERE user_id = ?`,
      [req.user.id]
    );
    const [[watched]] = await pool.execute(
      `SELECT COUNT(*) AS count FROM watched WHERE user_id = ?`,
      [req.user.id]
    );
    res.json({
      username: req.user.username,
      totalReviews: Number(reviews.count),
      totalWatched: Number(watched.count)
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Could not load profile.' });
  }
});

export default router;
