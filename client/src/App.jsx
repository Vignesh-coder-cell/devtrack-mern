import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight, CalendarDays, Check, ChevronDown, Clapperboard, Clock3,
  Film, MapPin, Play, Search, ShieldCheck, Ticket, UserRound, X
} from "lucide-react";
import { bookingApi, movieApi, paymentApi } from "./services/api";
import Login from "./login";

const razorpayCheckoutUrl = "https://checkout.razorpay.com/v1/checkout.js";
const seatRows = "ABCDEFGH".split("");
const seatNumbers = Array.from({ length: 10 }, (_, index) => index + 1);
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function dateKey(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function timeLabel(value) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit"
  });
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = razorpayCheckoutUrl;
    script.onload = () => window.Razorpay
      ? resolve()
      : reject(new Error("Razorpay Checkout could not be initialized."));
    script.onerror = () => reject(new Error("Could not load Razorpay Checkout. Check your internet connection."));
    document.body.appendChild(script);
  });
}

function openRazorpayCheckout(order, movieTitle, user) {
  return new Promise((resolve, reject) => {
    let finished = false;
    let cancelStarted = false;
    let verificationStarted = false;
    let checkout;

    async function cancelAndReject(error) {
      if (finished || cancelStarted) return;
      cancelStarted = true;
      try {
        await paymentApi.cancel(order.orderId);
        finished = true;
        reject(error);
      } catch (cancelError) {
        finished = true;
        reject(new Error(`${error.message} Seat hold release failed: ${cancelError.message}`));
      }
    }

    try {
      checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "ReelTime",
        description: `${movieTitle} movie tickets`,
        order_id: order.orderId,
        prefill: {
          name: user?.name || "",
          email: user?.email || ""
        },
        theme: { color: "#df3f52" },
        modal: {
          ondismiss: () => {
            if (!verificationStarted) {
              void cancelAndReject(new Error("Checkout cancelled. Your seat hold was released."));
            }
          }
        },
        handler: async (response) => {
          verificationStarted = true;
          try {
            const result = await paymentApi.verify(response);
            finished = true;
            resolve(result);
          } catch (error) {
            finished = true;
            reject(error);
          }
        }
      });

      checkout.on("payment.failed", (response) => {
        void cancelAndReject(new Error(
          response.error?.description || "Payment failed. Please try again."
        ));
        checkout.close();
      });
      checkout.open();
    } catch (error) {
      void cancelAndReject(error);
    }
  });
}

function MovieCard({ movie, onBook, onTrailer }) {
  const [posterFailed, setPosterFailed] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const previewTimer = useRef(null);
  const hasPoster = Boolean(movie.posterUrl) && !posterFailed;

  useEffect(() => () => window.clearTimeout(previewTimer.current), []);

  function startPreview() {
    if (!movie.trailerKey) return;
    previewTimer.current = window.setTimeout(() => setPreviewing(true), 500);
  }

  function stopPreview() {
    window.clearTimeout(previewTimer.current);
    setPreviewing(false);
  }

  return (
    <article className="movie-card">
      <div className="movie-poster-frame" onMouseEnter={startPreview} onMouseLeave={stopPreview}>
        <button
          className={`movie-poster poster-${movie.posterTheme}`}
          onClick={() => movie.trailerKey ? onTrailer(movie) : onBook(movie)}
          aria-label={movie.trailerKey ? `Watch ${movie.title} trailer` : `Book tickets for ${movie.title}`}
        >
          {hasPoster && <img className="poster-photo" src={movie.posterUrl} alt={`${movie.title} movie poster`} loading="lazy" onError={() => setPosterFailed(true)} />}
          {!hasPoster && <>
            <span className="poster-topline"><Clapperboard size={14} /> NOW SHOWING</span>
            <span className="poster-art"><span className="poster-orbit" /><span className="poster-star">✦</span></span>
            <span className="poster-title">{movie.title}</span>
            <span className="poster-bottom">{movie.genres.join("  ·  ")}</span>
          </>}
          {movie.trailerKey && <span className="poster-watch"><Play size={14} fill="currentColor" /> Watch trailer</span>}
          <span className="poster-rating">★ {movie.rating.toFixed(1)}</span>
        </button>
        {previewing && <iframe
          className="trailer-preview"
          src={`https://www.youtube-nocookie.com/embed/${movie.trailerKey}?autoplay=1&mute=1&controls=0&modestbranding=1&playsinline=1&rel=0`}
          title={`${movie.title} muted trailer preview`}
          allow="autoplay; encrypted-media"
          aria-hidden="true"
          tabIndex="-1"
        />}
      </div>
      <div className="movie-info">
        <div className="movie-title-row">
          <div><h3>{movie.title}</h3><p>{movie.genres.join(" · ")}</p></div>
          <span className="certificate">{movie.certificate}</span>
        </div>
        <div className="movie-meta">
          <span><Clock3 size={14} /> {Math.floor(movie.durationMinutes / 60)}h {movie.durationMinutes % 60}m</span>
          <span>{movie.language}</span>
        </div>
        <button className="button button-outline" onClick={() => onBook(movie)}>
          Book tickets <ArrowRight size={15} />
        </button>
      </div>
    </article>
  );
}

function TrailerDialog({ movie, onClose }) {
  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="trailer-dialog" role="dialog" aria-modal="true" aria-labelledby="trailer-title">
        <header className="trailer-header">
          <div><p className="eyebrow">OFFICIAL TRAILER</p><h2 id="trailer-title">{movie.title}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close trailer"><X size={20} /></button>
        </header>
        <div className="trailer-player">
          <iframe
            src={`https://www.youtube.com/embed/${movie.trailerKey}?autoplay=1&playsinline=1&rel=0`}
            title={`${movie.title} trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <div className="trailer-actions">
          <a
            className="button button-primary trailer-youtube-link"
            href={`https://www.youtube.com/watch?v=${movie.trailerKey}`}
            target="_blank"
            rel="noreferrer"
          >
            <Play size={14} fill="currentColor" /> Play on YouTube
          </a>
          <button className="button button-primary" onClick={onClose}>Back to movies</button>
        </div>
      </section>
    </div>
  );
}

function BookingDialog({ movie, onClose, onConfirm, busy }) {
  const [showtimeId, setShowtimeId] = useState(movie.showtimes[0]?._id || "");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [error, setError] = useState("");
  const selectedShowtime = movie.showtimes.find((showtime) => showtime._id === showtimeId);
  const dates = [...new Set(movie.showtimes.map((showtime) => dateKey(showtime.startsAt)))];
  const [selectedDate, setSelectedDate] = useState(dates[0] || "");
  const dateShowtimes = movie.showtimes.filter((showtime) => dateKey(showtime.startsAt) === selectedDate);

  function chooseShowtime(id) {
    setShowtimeId(id);
    setSelectedSeats([]);
    setError("");
  }

  function toggleSeat(seat) {
    setError("");
    setSelectedSeats((current) => current.includes(seat)
      ? current.filter((value) => value !== seat)
      : current.length < 10 ? [...current, seat] : current);
  }

  async function submitBooking() {
    if (!selectedShowtime || selectedSeats.length === 0) {
      setError("Choose a showtime and at least one seat.");
      return;
    }
    try {
      setError("");
      await onConfirm({ showtimeId: selectedShowtime._id, seats: selectedSeats });
    } catch (bookingError) {
      setError(bookingError.message);
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="booking-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <header className="dialog-header">
          <div>
            <p className="eyebrow">BOOK YOUR SEATS</p>
            <h2 id="booking-title">{movie.title}</h2>
            <p>{movie.language} · {movie.durationMinutes} min · {movie.certificate}</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close booking"><X size={20} /></button>
        </header>

        <div className="booking-step">
          <h3><CalendarDays size={17} /> Choose a date</h3>
          <div className="date-picker">
            {dates.map((date) => (
              <button
                key={date}
                className={`date-option ${date === selectedDate ? "selected" : ""}`}
                onClick={() => {
                  const firstShowtime = movie.showtimes.find((showtime) => dateKey(showtime.startsAt) === date);
                  setSelectedDate(date);
                  setShowtimeId(firstShowtime?._id || "");
                  setSelectedSeats([]);
                }}
              >
                {date}
              </button>
            ))}
          </div>
        </div>

        <div className="booking-step">
          <h3><MapPin size={17} /> Chennai cinemas</h3>
          {dateShowtimes.length ? (
            <div className="showtime-list">
              {dateShowtimes.map((showtime) => (
                <button
                  key={showtime._id}
                  className={`showtime-option ${showtime._id === showtimeId ? "selected" : ""}`}
                  onClick={() => chooseShowtime(showtime._id)}
                >
                  <strong>{timeLabel(showtime.startsAt)}</strong>
                  <span>{showtime.cinema} · {showtime.auditorium}</span>
                  <small>{showtime.format} · {currency.format(showtime.price)} / seat</small>
                </button>
              ))}
            </div>
          ) : <p className="muted-copy">No showtimes are available for this date.</p>}
        </div>

        {selectedShowtime && (
          <div className="booking-step seat-step">
            <div className="seat-heading"><h3>Select seats</h3><span>Up to 10 seats</span></div>
            <div className="screen-indicator">SCREEN</div>
            <div className="seat-grid" aria-label="Seat selection">
              {seatRows.flatMap((row) => seatNumbers.map((number) => {
                const seat = `${row}${number}`;
                const booked = selectedShowtime.bookedSeats.includes(seat);
                const held = selectedShowtime.heldSeats?.includes(seat) || false;
                const unavailable = booked || held;
                const selected = selectedSeats.includes(seat);
                return (
                  <button
                    key={seat}
                    className={`seat ${unavailable ? "unavailable" : ""} ${held && !booked ? "held" : ""} ${selected ? "selected" : ""}`}
                    disabled={unavailable}
                    onClick={() => toggleSeat(seat)}
                    aria-label={`${seat}${booked ? " booked" : held ? " held by another customer" : selected ? " selected" : " available"}`}
                    aria-pressed={selected}
                  >
                    {number}
                  </button>
                );
              }))}
            </div>
            <div className="seat-legend">
              <span><i className="legend-seat" /> Available</span>
              <span><i className="legend-seat chosen" /> Selected</span>
              <span><i className="legend-seat held" /> Held</span>
              <span><i className="legend-seat taken" /> Booked</span>
            </div>
          </div>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}
        <footer className="dialog-footer">
          <div><span>Total · {selectedSeats.length} {selectedSeats.length === 1 ? "seat" : "seats"}</span><strong>{currency.format((selectedShowtime?.price || 0) * selectedSeats.length)}</strong></div>
          <button className="button button-primary" disabled={busy || selectedSeats.length === 0} onClick={submitBooking}>
            {busy ? "Opening secure checkout..." : "Continue to payment"}
          </button>
        </footer>
        <p className="simulation-note"><ShieldCheck size={14} /> Secure test checkout · Choose UPI or card in Razorpay</p>
      </section>
    </div>
  );
}

function TicketCard({ booking }) {
  const showtime = booking.showtime;
  const movie = showtime?.movie;
  if (!showtime || !movie) return null;

  return (
    <article className="ticket-card">
      <div className={`ticket-poster poster-${movie.posterTheme}`}>
        {movie.posterUrl ? <img src={movie.posterUrl} alt={`${movie.title} poster`} loading="lazy" /> : <Film size={27} />}
      </div>
      <div className="ticket-main">
        <div className="ticket-title"><div><p className="eyebrow">BOOKING CONFIRMED</p><h3>{movie.title}</h3></div><span className="ticket-check"><Check size={17} /></span></div>
        <div className="ticket-details">
          <span><CalendarDays size={15} /> {dateKey(showtime.startsAt)} · {timeLabel(showtime.startsAt)}</span>
          <span><MapPin size={15} /> {showtime.cinema}, {showtime.city} · {showtime.auditorium}</span>
          <span><Ticket size={15} /> Seats {booking.seats.join(", ")}</span>
        </div>
      </div>
      <div className="ticket-total"><span>{booking.bookingCode}</span><strong>{currency.format(booking.totalAmount)}</strong><small>PAID VIA {(booking.paymentMethod || "payment").toUpperCase()}</small></div>
    </article>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => Boolean(localStorage.getItem("token")));
  const [user, setUser] = useState(getStoredUser);
  const [movies, setMovies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [view, setView] = useState("movies");
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("all");
  const [loadingMovies, setLoadingMovies] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [activeMovie, setActiveMovie] = useState(null);
  const [activeTrailer, setActiveTrailer] = useState(null);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");

  const loadMovies = useCallback(async () => {
    setLoadingMovies(true);
    setPageError("");
    try {
      const result = await movieApi.getAll({ search, genre: genre === "all" ? "" : genre });
      setMovies(result.data);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoadingMovies(false);
    }
  }, [search, genre]);

  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    setPageError("");
    try {
      const result = await bookingApi.getMine();
      setBookings(result.data);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (loggedIn) loadMovies();
    else setMovies([]);
  }, [loggedIn, loadMovies]);

  useEffect(() => {
    if (loggedIn && view === "bookings") loadBookings();
  }, [loggedIn, view, loadBookings]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const genres = useMemo(
    () => [...new Set(movies.flatMap((movie) => movie.genres))].sort(),
    [movies]
  );
  const featuredMovie = movies[0];

  async function confirmBooking(details) {
    setBookingBusy(true);
    try {
      const order = await paymentApi.createOrder(details);
      try {
        await loadRazorpayCheckout();
      } catch (error) {
        try {
          await paymentApi.cancel(order.orderId);
        } catch (cancelError) {
          throw new Error(`${error.message} Seat hold release failed: ${cancelError.message}`);
        }
        throw error;
      }
      const result = await openRazorpayCheckout(order, activeMovie.title, user);
      setNotice(result.message);
      setActiveMovie(null);
      setView("bookings");
    } finally {
      setBookingBusy(false);
    }
  }

  function signOut() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedIn(false);
    setUser(null);
    setBookings([]);
    setView("movies");
  }

  if (!loggedIn) {
    return <Login onLogin={() => {
      setUser(getStoredUser());
      setLoggedIn(true);
    }} />;
  }

  return (
    <div className="cinema-app">
      <header className="site-header">
        <a className="cinema-brand" href="#" onClick={(event) => { event.preventDefault(); setView("movies"); }}>
          <span className="brand-icon"><Clapperboard size={20} /></span>
          <span>reel<span>time</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={view === "movies" ? "active" : ""} onClick={() => setView("movies")}>Movies</button>
          <button className={view === "bookings" ? "active" : ""} onClick={() => setView("bookings")}>My tickets</button>
        </nav>
        <div className="header-account">
          <span className="location-label"><MapPin size={14} /> Chennai</span>
          <span className="account-name"><UserRound size={15} /> {user?.name || "Moviegoer"}</span>
          <button className="signout-button" onClick={signOut}>Sign out</button>
        </div>
      </header>

      {view === "movies" ? (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <p className="eyebrow"><span className="live-dot" /> THE BIG SCREEN IS CALLING</p>
              <h1>Make tonight<br />a <em>movie</em> night.</h1>
              <p className="hero-description">Find your next favorite, pick your seats, and settle in. Great stories are better together.</p>
              <button className="button button-primary hero-button" onClick={() => document.getElementById("now-showing")?.scrollIntoView({ behavior: "smooth" })}>
                Explore movies <ArrowRight size={17} />
              </button>
              <div className="hero-perks"><span><Check size={14} /> Easy booking</span><span><Check size={14} /> Choose your seats</span></div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="hero-light" />
              <div className="hero-ticket"><Ticket size={34} /><span>ADMIT<br />ONE</span></div>
              <div className="hero-caption"><span>YOUR NEXT<br />GREAT STORY</span><Clapperboard size={25} /></div>
            </div>
            <div className="hero-footnote"><span>01 — 06</span><span>NEW STORIES EVERY WEEK</span></div>
          </section>

          <section className="catalog-section" id="now-showing">
            <div className="section-title-row">
              <div><p className="eyebrow">PICK YOUR PICTURE</p><h2>{featuredMovie ? "Now showing" : "Find a movie"}</h2><p className="section-subtitle">A good story is just a few seats away.</p></div>
              <span className="cinema-count"><span /> {movies.length} films playing</span>
            </div>
            <div className="catalog-tools">
              <label className="movie-search"><Search size={17} /><input placeholder="Search movies, genres..." value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search movies" /></label>
              <label className="genre-select"><span>Genre</span><select value={genre} onChange={(event) => setGenre(event.target.value)} aria-label="Filter by genre"><option value="all">All genres</option>{genres.map((value) => <option key={value} value={value}>{value}</option>)}</select><ChevronDown size={15} /></label>
            </div>

            {pageError && <div className="page-error" role="alert">{pageError}<button onClick={view === "bookings" ? loadBookings : loadMovies}>Try again</button></div>}
            {loadingMovies ? <div className="catalog-message"><span className="spinner" /> Finding showtimes...</div> :
              movies.length ? <div className="movie-grid">{movies.map((movie) => <MovieCard key={movie._id} movie={movie} onBook={setActiveMovie} onTrailer={setActiveTrailer} />)}</div> :
                <div className="catalog-empty"><Film size={26} /><h3>No movies found</h3><p>Try a different title or genre.</p></div>}
          </section>
        </main>
      ) : (
        <main className="tickets-page">
          <section className="tickets-heading">
            <p className="eyebrow">YOUR CINEMA PLANS</p>
            <h1>My tickets<span>.</span></h1>
            <p>Every great night out, all in one place.</p>
          </section>
          {pageError && <div className="page-error" role="alert">{pageError}<button onClick={loadBookings}>Try again</button></div>}
          {loadingBookings ? <div className="catalog-message"><span className="spinner" /> Loading your tickets...</div> :
            bookings.length ? <div className="tickets-list">{bookings.map((booking) => <TicketCard key={booking._id} booking={booking} />)}</div> :
              <div className="tickets-empty"><div><Ticket size={25} /></div><h2>Your next movie night starts here.</h2><p>You haven’t booked any tickets yet. Find a movie and pick your seats.</p><button className="button button-primary" onClick={() => setView("movies")}>Browse movies <ArrowRight size={16} /></button></div>}
        </main>
      )}

      <footer className="site-footer">
        <span>REELTIME <i>·</i> THE MOVIE NIGHT STARTS HERE</span>
        <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">POSTERS VIA TMDB · TRAILERS VIA YOUTUBE</a>
        <span>RAZORPAY TEST MODE · NO REAL CHARGES</span>
      </footer>
      {activeMovie && <BookingDialog movie={activeMovie} onClose={() => setActiveMovie(null)} onConfirm={confirmBooking} busy={bookingBusy} />}
      {activeTrailer && <TrailerDialog movie={activeTrailer} onClose={() => setActiveTrailer(null)} />}
      {notice && <div className="toast-message" role="status"><Check size={17} /> {notice}</div>}
    </div>
  );
}
