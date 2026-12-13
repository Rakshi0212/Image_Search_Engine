import { useState, useEffect } from 'react';
import './App.css';

function App() {

  const [search, setSearch] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState([]);
  // Load saved favorites from localStorage
  useEffect(() => {
  const savedFavorites = localStorage.getItem('pixelfind-favorites');

  if (savedFavorites) {
    setFavorites(JSON.parse(savedFavorites));
  }
  }, []);
  // Save favorites whenever they change
  useEffect(() => {
  localStorage.setItem(
    'pixelfind-favorites',
    JSON.stringify(favorites)
  );
  }, [favorites]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
  const savedTheme = localStorage.getItem('pixelfind-theme');

  return savedTheme === null
    ? true
    : savedTheme === 'dark';
  });
  // Save selected theme
  useEffect(() => {
  localStorage.setItem(
    'pixelfind-theme',
    darkMode ? 'dark' : 'light'
  );
  }, [darkMode]);

  // Fetch images from Wikimedia Commons

  const fetchImages = async (keyword, currentPage = 1) => {

    if (!keyword.trim()) return;

   if (currentPage === 1) {
  setLoading(true);
  setImages([]);
  } else {
  setLoadingMore(true);
  }

  setError('');

    try {

      const params = new URLSearchParams({
        action: 'query',
        generator: 'search',
        gsrsearch: keyword,
        gsrnamespace: '6',
        gsrlimit: '30',
        gsroffset: String((currentPage - 1) * 30),
        prop: 'imageinfo',
        iiprop: 'url',
        iiurlwidth: '600',
        format: 'json',
        origin: '*'
      });

      const response = await fetch(
        `https://commons.wikimedia.org/w/api.php?${params}`
      );

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();

      const results = Object.values(
        data.query?.pages || {}
      );

      const formattedImages = results
        .filter(item => item.imageinfo?.[0]?.thumburl)
        .map(item => ({
          id: item.pageid,
          title: item.title.replace('File:', ''),
          url: item.imageinfo[0].thumburl,
          original: item.imageinfo[0].url
        }));

      if (currentPage === 1) {
  setImages(formattedImages);
  } else {
  setImages(previous => [...previous, ...formattedImages]);
  }

     if (formattedImages.length === 0 && currentPage === 1) {
  setError('No images found. Try another keyword!');
  } 

    } catch (err) {

      console.error(err);
      setError('Unable to load images. Please try again.');

    } finally {

      setLoading(false);

      setLoadingMore(false);
    }

  };

  // Load default images

  useEffect(() => {
    setSearch('Nature');
    fetchImages('Nature');
  }, []);
  // Close image preview using Escape key

  useEffect(() => {

  const handleKeyDown = (event) => {

    if (event.key === 'Escape') {
      setSelectedImage(null);
    }

  };

  window.addEventListener('keydown', handleKeyDown);

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };

  }, []);

  // Search button

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    setPage(1);

  setShowFavorites(false);

  setSearchHistory(previous => [
    search,
    ...previous.filter(
      item => item.toLowerCase() !== search.toLowerCase()
    )
  ]);
    fetchImages(search, 1);
  };

  // Category search

  const handleCategory = (category) => {
    setSearch(category);
    setShowFavorites(false);
    setPage(1);

  setSearchHistory(previous => [
    category,
    ...previous.filter(
      item => item.toLowerCase() !== category.toLowerCase()
    )
  ]);
    fetchImages(category, 1);
  };
  const loadMore = () => {
  const nextPage = page + 1;

  setPage(nextPage);
  fetchImages(search, nextPage);
  };
  const toggleFavorite = (image) => {
  setFavorites(previous => {
    const exists = previous.some(
      item => item.id === image.id
    );

    if (exists) {
      return previous.filter(
        item => item.id !== image.id
      );
    }

    return [...previous, image];
  });
  };

  return (

    <div className={`app ${darkMode ? 'dark-theme' : 'light-theme'}`}>
      {/* NAVBAR */}

      <nav className="navbar">

        <h2 className="logo">✦ PixelFind</h2>

        <div className="nav-links">

  <a href="#" onClick={() => setShowFavorites(false)}>
    Home
  </a>

  <a
    href="#explore"
    onClick={() => setShowFavorites(false)}
  >
    Explore
  </a>

  <button
    className="favorites-nav"
    onClick={() => setShowFavorites(true)}
  >
    ❤️ Favorites ({favorites.length})
  </button>
  <button
  className="theme-toggle"
  onClick={() => setDarkMode(!darkMode)}
  >
  {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
  </button>

  </div>

      </nav>


      {/* HERO SECTION */}

      <section className="hero">

        <p className="tagline">
          DISCOVER • EXPLORE • INSPIRE
        </p>

        <h1>
          Discover the world
          <br />
          through <span>images.</span>
        </h1>

        <p className="description">
          Search and explore beautiful photographs from around the world.
        </p>


        {/* SEARCH BAR */}

        <form className="search-box" onSubmit={handleSearch}>

          <span>⌕</span>

          <input
  type="text"
  placeholder="Search nature, technology, animals..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  />

  {search && (
  <button
    type="button"
    className="clear-search"
    onClick={() => setSearch('')}
  >
    ✕
  </button>
  )}

          <button type="submit">
            Search
          </button>

        </form>


        {/* CATEGORIES */}

        <div className="categories">

          {[
            'Nature',
            'Technology',
            'Animals',
            'Architecture',
            'Flowers',
            'Travel',
            'Cars',
            'Space'
          ].map(category => (

            <button
              key={category}
              onClick={() => handleCategory(category)}
            >
              {category}
            </button>

          ))}

        </div>
        {/* SEARCH HISTORY */}

  {searchHistory.length > 0 && (

  <div className="search-history">

    <h3>Recent Searches</h3>

    <div className="history-items">

      {searchHistory.slice(0, 5).map((item, index) => (

        <button
          key={index}
          onClick={() => handleCategory(item)}
        >
          ↻ {item}
        </button>

      ))}

    </div>

  </div>

  )}

      </section>


      {/* IMAGE GALLERY */}

      <section className="gallery" id="explore">

        <div className="gallery-heading">

  <h2>
    {showFavorites ? 'Your Favorites ❤️' : 'Explore Collection'}
  </h2>

  <p>
    {showFavorites
      ? 'All your saved images in one place.'
      : 'Discover something beautiful today.'}
  </p>

  {!loading && (
    <div className="image-counter">
      {showFavorites
        ? `${favorites.length} saved images`
        : `${images.length} images found`}
    </div>
  )}

  </div>


        {/* LOADING */}

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Searching beautiful images...</p>
          </div>
        )}


        {/* ERROR */}

        {!loading && error && (
          <p className="error">{error}</p>
        )}


     {/* IMAGE GRID */}

  {!loading && (

  <>

    {(showFavorites ? favorites : images).length === 0 ? (

      <div className="empty-favorites">

        <div className="empty-icon">♡</div>

        <h3>
          {showFavorites
            ? 'No favorites yet!'
            : 'No images to display'}
        </h3>

        <p>
          {showFavorites
            ? 'Start exploring and save your favourite images here.'
            : 'Try searching for something beautiful.'}
        </p>

        {showFavorites && (
          <button onClick={() => setShowFavorites(false)}>
            Explore Images
          </button>
        )}

      </div>

    ) : (

      <div className="image-grid">

        {(showFavorites ? favorites : images).map(image => (

          <div className="image-card" key={image.id}>

            <img
  src={image.url}
  alt={image.title}
  loading="lazy"
  onClick={() => setSelectedImage(image)}
  className="clickable-image"
  />

            <button
              className="favorite-btn"
              onClick={() => toggleFavorite(image)}
            >
              {favorites.some(item => item.id === image.id)
                ? '❤️'
                : '🤍'}
            </button>

            <div className="image-info">

              <h3>{image.title}</h3>

              <a
                href={image.original}
                target="_blank"
                rel="noreferrer"
              >
                View Original ↗
              </a>

            </div>

          </div>

        ))}

      </div>

    )}

    {!showFavorites && images.length > 0 && !loadingMore && (
      <button className="load-more" onClick={loadMore}>
        Load More Images
      </button>
    )}

    {!showFavorites && loadingMore && (
      <p className="loading-more-text">
        Loading more images...
      </p>
    )}

  </>

  )}


        

      </section>
  {/* IMAGE PREVIEW MODAL */}

  {selectedImage && (

  <div
    className="modal-overlay"
    onClick={() => setSelectedImage(null)}
  >

    <div
      className="modal-content"
      onClick={(e) => e.stopPropagation()}
    >

      <button
        className="modal-close"
        onClick={() => setSelectedImage(null)}
      >
        ✕
      </button>

      <img
        src={selectedImage.original}
        alt={selectedImage.title}
      />

      <h2>{selectedImage.title}</h2>

      <a
        href={selectedImage.original}
        target="_blank"
        rel="noreferrer"
      >
        View Original Image ↗
      </a>

    </div>

  </div>

  )}

      {/* FOOTER */}

      <footer>

        <p>
          © 2026 PixelFind | Discover inspiration everywhere.
        </p>

      </footer>

    </div>

  );

}

export default App;