
import { Router } from 'express';

const router = Router();

async function tmdb(path) {
  if (!process.env.TMDB_READ_ACCESS_TOKEN) {
    throw new Error('TMDB_READ_ACCESS_TOKEN is missing in server/.env');
  }

  const response = await fetch(
    `https://api.themoviedb.org/3${path}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_READ_ACCESS_TOKEN}`,
        accept: 'application/json'
      }
    }
  );

  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status})`);
  }

  return response.json();
}

const safe = fn => async (req, res) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    console.error(e);
    res.status(502).json({
      message: e.message || 'Movie service error'
    });
  }
};
router.get(
  '/indian-trending',
  safe(req => {
    const allowedLanguages = [
      'hi', 'ta', 'te', 'ml', 'kn', 'mr', 'bn', 'pa'
    ];

    const language = allowedLanguages.includes(req.query.language)
      ? req.query.language
      : '';

    const page = Math.min(
      500,
      Math.max(1, Number.parseInt(req.query.page, 10) || 1)
    );

    const languageFilter = language
      ? `&with_original_language=${language}`
      : '';

    return tmdb(
      `/discover/movie?with_origin_country=IN${languageFilter}&sort_by=popularity.desc&include_adult=false&language=en-US&page=${page}`
    );
  })
);
router.get(
  '/trending',
  safe(() => tmdb('/trending/movie/week?language=en-US'))
);

router.get(
  '/popular',
  safe(() => tmdb('/movie/popular?language=en-US&page=1'))
);

router.get(
  '/search',
  safe(req =>
    tmdb(
      `/search/movie?query=${encodeURIComponent(req.query.q || '')}&include_adult=false&language=en-US&page=1`
    )
  )
);

// Trailer endpoint
router.get(
  '/:id/trailer',
  safe(async req => {
    const data = await tmdb(
      `/movie/${encodeURIComponent(req.params.id)}/videos?language=en-US`
    );

    const videos = data.results || [];

    const trailer =
      videos.find(
        video =>
          video.site === 'YouTube' &&
          video.type === 'Trailer' &&
          video.official
      ) ||
      videos.find(
        video =>
          video.site === 'YouTube' &&
          video.type === 'Trailer'
      ) ||
      videos.find(
        video =>
          video.site === 'YouTube' &&
          video.type === 'Teaser'
      );

    if (!trailer) {
      return { trailer: null };
    }

    return {
      trailer: {
        key: trailer.key,
        name: trailer.name,
        site: trailer.site,
        type: trailer.type,
        official: trailer.official
      }
    };
  })
);

router.get(
  '/:id',
  safe(req =>
    tmdb(
      `/movie/${encodeURIComponent(req.params.id)}?append_to_response=credits,recommendations&language=en-US`
    )
  )
);

export default router;
