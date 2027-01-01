import Movie from "../models/Movie.js";
import Showtime from "../models/Showtime.js";

const sampleMovies = [
  {
    title: "The Last Signal",
    synopsis: "A radio engineer follows an impossible transmission to the edge of a changing world.",
    genres: ["Sci-fi", "Thriller"],
    durationMinutes: 126,
    language: "English",
    certificate: "UA 13+",
    rating: 8.4,
    posterTheme: "ocean"
  },
  {
    title: "Neon Horizon",
    synopsis: "Two rival couriers race through a luminous city to deliver one life-changing message.",
    genres: ["Action", "Adventure"],
    durationMinutes: 119,
    language: "English",
    certificate: "UA 13+",
    rating: 8.1,
    posterTheme: "ember"
  },
  {
    title: "The Paper Kingdom",
    synopsis: "A young illustrator discovers that the stories she draws are coming to life.",
    genres: ["Fantasy", "Family"],
    durationMinutes: 108,
    language: "English",
    certificate: "U",
    rating: 7.9,
    posterTheme: "violet"
  },
  {
    title: "Wild Current",
    synopsis: "A coastal rescue team faces its greatest test during a season of record storms.",
    genres: ["Drama", "Adventure"],
    durationMinutes: 132,
    language: "Tamil",
    certificate: "UA 13+",
    rating: 8.6,
    posterTheme: "forest"
  },
  {
    title: "Midnight Protocol",
    synopsis: "An analyst has one night to uncover who is rewriting the city's digital records.",
    genres: ["Mystery", "Thriller"],
    durationMinutes: 114,
    language: "Hindi",
    certificate: "UA 16+",
    rating: 8.2,
    posterTheme: "gold"
  },
  {
    title: "Summer on Saturn",
    synopsis: "A homesick astronaut finds unexpected friendship at a faraway research station.",
    genres: ["Comedy", "Sci-fi"],
    durationMinutes: 104,
    language: "English",
    certificate: "U",
    rating: 7.7,
    posterTheme: "rose"
  },
  {
    title: "Avengers: Doomsday",
    synopsis: "Earth's heroes unite to face a threat with consequences for the entire multiverse.",
    genres: ["Action", "Sci-fi"],
    durationMinutes: 154,
    language: "English",
    certificate: "UA 13+",
    rating: 8.7,
    posterTheme: "ember",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/hMotqODyfCeyKCgZSrjAskZ10zt.jpg",
    trailerKey: "WwXD5OTlyHg"
  },
  {
    title: "Dune: Part Three",
    synopsis: "On Arrakis, Paul Atreides faces the cost of power as the future of the empire hangs in the balance.",
    genres: ["Sci-fi", "Drama"],
    durationMinutes: 165,
    language: "English",
    certificate: "UA 13+",
    rating: 8.6,
    posterTheme: "gold",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/q2oFnkbhYsDKsYMMl8PyGOAPfjY.jpg",
    trailerKey: "uJqaGLmZpGo"
  },
  {
    title: "Avatar: Fire and Ash",
    synopsis: "A new journey across Pandora brings unfamiliar Na'vi, striking landscapes, and fresh conflict.",
    genres: ["Action", "Fantasy"],
    durationMinutes: 192,
    language: "English",
    certificate: "UA 13+",
    rating: 8.3,
    posterTheme: "ocean",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/g96wHxU7EnoIFwemb2RgohIXrgW.jpg",
    trailerKey: "8QVYLudMjJA"
  },
  {
    title: "F1: The Movie",
    synopsis: "A veteran driver returns to the track to help a struggling team compete at the highest level.",
    genres: ["Drama", "Sport"],
    durationMinutes: 155,
    language: "English",
    certificate: "UA 13+",
    rating: 8.1,
    posterTheme: "ember",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/rSlpL6HnVvYIDP2DasSY0R1WOpR.jpg",
    trailerKey: "5VYltuYGupU"
  },
  {
    title: "Superman",
    synopsis: "A new chapter follows Clark Kent as he balances his Kryptonian heritage with life on Earth.",
    genres: ["Action", "Adventure"],
    durationMinutes: 129,
    language: "English",
    certificate: "UA 13+",
    rating: 8.0,
    posterTheme: "ocean",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/ombsmhYUqR4qqOLOxAyr5V8hbyv.jpg",
    trailerKey: "gYTa05KN6RA"
  },
  {
    title: "Avengers: Endgame",
    synopsis: "The remaining Avengers come together for one last attempt to restore what was lost.",
    genres: ["Action", "Sci-fi"],
    durationMinutes: 181,
    language: "English",
    certificate: "UA 13+",
    rating: 8.4,
    posterTheme: "gold",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/jtDv3lCnST0fZRvdYFwR5CVwK2x.jpg",
    trailerKey: "LPhqL4DqzBg"
  },
  {
    title: "Spider-Man: No Way Home",
    synopsis: "Peter Parker's life changes when his identity becomes public and familiar worlds collide.",
    genres: ["Action", "Adventure"],
    durationMinutes: 148,
    language: "English",
    certificate: "UA 13+",
    rating: 8.3,
    posterTheme: "rose",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/tJ44EffQBBUMc61xa8QDz0oijQT.jpg",
    trailerKey: "JfVOs4VSpmA"
  },
  {
    title: "Interstellar",
    synopsis: "A team of explorers ventures beyond Earth in search of a future for humanity.",
    genres: ["Sci-fi", "Drama"],
    durationMinutes: 169,
    language: "English",
    certificate: "UA 13+",
    rating: 8.6,
    posterTheme: "violet",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg",
    trailerKey: "zSWdZVtXT7E"
  },
  {
    title: "Inception",
    synopsis: "A skilled specialist takes on a final job that blurs the line between dreams and reality.",
    genres: ["Sci-fi", "Thriller"],
    durationMinutes: 148,
    language: "English",
    certificate: "UA 13+",
    rating: 8.5,
    posterTheme: "forest",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg",
    trailerKey: "Jvurpf91omw"
  },
  {
    title: "Zootopia 2",
    synopsis: "Partners Judy Hopps and Nick Wilde take on a new case across the ever-surprising city.",
    genres: ["Animation", "Comedy"],
    durationMinutes: 108,
    language: "English",
    certificate: "U",
    rating: 8.2,
    posterTheme: "rose",
    posterUrl: "https://media.themoviedb.org/t/p/w300_and_h450_face/oJ7g2CifqpStmoYQyaLQgEU32qO.jpg",
    trailerKey: "LzMyLV2pwws"
  }
];

const cinemas = [
  { cinema: "Luma Cinemas", auditorium: "Screen 1", city: "Bengaluru" },
  { cinema: "Grand Screen", auditorium: "Screen 3", city: "Bengaluru" }
];

export async function seedCatalog() {
  let movies = await Movie.find();
  const knownTitles = new Set(movies.map((movie) => movie.title));
  const missingMovies = sampleMovies.filter((movie) => !knownTitles.has(movie.title));
  if (missingMovies.length) {
    movies = movies.concat(await Movie.insertMany(missingMovies));
  }

  await Promise.all(
    sampleMovies
      .filter((movie) => movie.posterUrl && movie.trailerKey)
      .map((movie) => Movie.updateOne(
        { title: movie.title },
        { $set: { posterUrl: movie.posterUrl, trailerKey: movie.trailerKey } }
      ))
  );

  await Showtime.updateMany(
    { cinema: { $in: cinemas.map(({ cinema }) => cinema) }, city: "Chennai" },
    { $set: { city: "Bengaluru" } }
  );

  const now = new Date();
  const scheduledMovieIds = new Set(
    (await Showtime.distinct("movie", {
      movie: { $in: movies.map((movie) => movie._id) },
      startsAt: { $gte: now }
    })).map((id) => id.toString())
  );
  const moviesNeedingShowtimes = movies.filter(
    (movie) => !scheduledMovieIds.has(movie._id.toString())
  );
  if (!moviesNeedingShowtimes.length) return;

  const times = [
    { hour: 11, minute: 30, format: "2D" },
    { hour: 15, minute: 0, format: "2D" },
    { hour: 19, minute: 30, format: "IMAX" }
  ];
  const showtimes = [];

  for (const movie of moviesNeedingShowtimes) {
    for (let day = 0; day < 5; day += 1) {
      for (const time of times) {
        const startsAt = new Date();
        startsAt.setDate(startsAt.getDate() + day);
        startsAt.setHours(time.hour, time.minute, 0, 0);
        if (startsAt <= now) continue;

        for (const [cinemaIndex, venue] of cinemas.entries()) {
          showtimes.push({
            movie: movie._id,
            ...venue,
            startsAt,
            format: time.format,
            price: 220 + cinemaIndex * 50 + (time.format === "IMAX" ? 100 : 0)
          });
        }
      }
    }
  }

  await Showtime.insertMany(showtimes);
  console.log(`Added ${missingMovies.length} sample movies and ${showtimes.length} showtimes`);
}
