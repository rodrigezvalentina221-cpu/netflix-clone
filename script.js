// 1. CONFIGURACIÓN DE LA API Y ESTADO (VARIABLES GLOBALES)
const API_KEY = 'b215a47e60204c84cf7f4d135e386f74'; // Tu llave de acceso de TMDB
const BASE_URL = 'https://api.themoviedb.org/3'; // URL base para peticiones
const IMG_PATH = 'https://image.tmdb.org/t/p/w500'; // Ruta base para las imágenes

let page = 1; // Controla la página actual para el scroll infinito
let currentSearch = ''; // Guarda el texto que el usuario escribe en el buscador
let currentGenre = ''; // Guarda el ID del género seleccionado
let currentRating = ''; // Guarda la puntuación mínima seleccionada
let isLoading = false; // Evita que se disparen múltiples peticiones a la vez al hacer scroll

// 2. ELEMENTOS DEL DOM (REFERENCIAS AL HTML)
const movieGrid = document.getElementById('movie-grid'); // Contenedor de películas
const searchInput = document.getElementById('search-input'); // Cuadro de búsqueda
const genreSelect = document.getElementById('genre-filter'); // Selector de géneros
const ratingSelect = document.getElementById('rating-filter'); // Selector de puntuación (NUEVO)
const themeBtn = document.getElementById('theme-toggle'); // Botón de cambio de tema
const modal = document.getElementById('movie-modal'); // Modal de detalles
const modalBody = document.getElementById('modal-body'); // Cuerpo del modal
// Seleccionamos el logo de Netflix para que funcione como botón de inicio
const homeLogo = document.getElementById('home-logo');

// --- FUNCIONES DE CARGA ---

/**
 * Función principal para obtener películas.
 * @param {boolean} reset - Si es true, borra la pantalla y vuelve a la página 1.
 */
async function getMovies(reset = false) {
    if (isLoading) return; // Si ya está cargando datos, sale de la función
    isLoading = true; // Bloquea nuevas peticiones
    
    if (reset) { 
        page = 1; // Reinicia el contador de páginas
        movieGrid.innerHTML = ''; // Limpia el grid de películas
    }

    // Construcción de la URL base
    let url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=es-ES&page=${page}&sort_by=popularity.desc`;
    
    // Si el usuario está buscando algo, cambiamos al endpoint de búsqueda
    if (currentSearch) {
        url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=es-ES&query=${currentSearch}&page=${page}`;
    }
    
    // FILTROS: Si hay género seleccionado, lo añadimos a la URL
    if (currentGenre) {
        url += `&with_genres=${currentGenre}`;
    }

    // FILTROS: Si hay puntuación seleccionada, añadimos el filtro de "mayor o igual a"
    if (currentRating) {
        url += `&vote_average.gte=${currentRating}`;
    }

    try {
        const res = await fetch(url); // Realiza la petición a la API
        const data = await res.json(); // Convierte la respuesta a JSON
        renderMovies(data.results); // Envía los resultados a la función de dibujo
        isLoading = false; // Libera el bloqueo para permitir más cargas
    } catch (err) { 
        console.error("Error en la petición API:", err); // Muestra errores en consola
        isLoading = false; // Libera el bloqueo incluso si hay error
    }
}

/**
 * Función para crear y mostrar las tarjetas de películas en el HTML.
 */
function renderMovies(movies) {
    movies.forEach(movie => {
        if (!movie.poster_path) return; // Si la película no tiene póster, no la dibuja
        
        const card = document.createElement('div'); // Crea un contenedor div
        card.classList.add('movie-card'); // Le añade la clase CSS 'movie-card'
        card.innerHTML = `<img src="${IMG_PATH + movie.poster_path}" alt="${movie.title}">`; // Inserta la imagen
        
        // EVENTO: Al hacer clic en la tarjeta, abre el modal de detalles
        card.onclick = () => showMovieDetails(movie.id);
        
        movieGrid.appendChild(card); // Añade la tarjeta al contenedor principal
    });
}

// --- PÁGINA DE DETALLE (MODAL) ---

/**
 * Obtiene y muestra los detalles completos de una película.
 */
async function showMovieDetails(id) {
    // Pedimos información básica, créditos y videos en paralelo para ganar velocidad
    const [info, credits, videos] = await Promise.all([
        fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=es-ES`).then(r => r.json()),
        fetch(`${BASE_URL}/movie/${id}/credits?api_key=${API_KEY}&language=es-ES`).then(r => r.json()),
        fetch(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}`).then(r => r.json())
    ]);

    // Buscamos el tráiler oficial en YouTube
    const trailer = videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
    // Obtenemos los nombres de los primeros 5 actores
    const cast = credits.cast.slice(0, 5).map(c => c.name).join(', ');

    // Inyectamos el contenido en el cuerpo del modal
    modalBody.innerHTML = `
        <div class="modal-detail-grid">
            <img src="${IMG_PATH + info.poster_path}" style="width:100%; border-radius:8px;">
            <div class="info">
                <h2>${info.title}</h2>
                <p><strong>Sinopsis:</strong> ${info.overview}</p>
                <p><strong>Géneros:</strong> ${info.genres.map(g => g.name).join(', ')}</p>
                <p><strong>Puntuación:</strong> ⭐ ${info.vote_average.toFixed(1)}</p>
                <p><strong>Reparto:</strong> ${cast}</p>
                <button class="btn-fav" onclick="toggleFavorite(${info.id}, '${info.title.replace(/'/g, "")}')">
                    Añadir a Favoritos ❤️
                </button>
                <div class="video-container" style="margin-top:20px;">
                    <!-- CORRECCIÓN: Link de YouTube reparado -->
                    ${trailer ? `<iframe width="100%" height="315" src="https://www.youtube.com/embed/${trailer.key}" frameborder="0" allowfullscreen></iframe>` : '<p>No hay trailer disponible</p>'}
                </div>
            </div>
        </div>
    `;
    modal.classList.remove('hidden'); // Muestra el modal quitando la clase 'hidden'
    document.body.style.overflow = 'hidden'; // Bloquea el scroll del fondo
}

// --- LÓGICA DE CIERRE DEL MODAL ---

/**
 * Función para cerrar el modal y limpiar contenido.
 */
const closeModal = () => {
    modal.classList.add('hidden'); // Oculta el modal
    modalBody.innerHTML = ''; // Borra el contenido (esto detiene el video)
    document.body.style.overflow = 'auto'; // Habilita de nuevo el scroll
};

document.getElementById('close-modal').onclick = closeModal; // Cierre con el botón X
window.onclick = (e) => { if (e.target.classList.contains('modal-overlay')) closeModal(); }; // Cierre clic fuera
window.onkeydown = (e) => { if (e.key === 'Escape') closeModal(); }; // Cierre con tecla Escape

// --- FILTROS Y BÚSQUEDA ---

// BUSCADOR: Se activa cada vez que el usuario escribe una letra
searchInput.oninput = (e) => {
    currentSearch = e.target.value; // Actualiza el texto de búsqueda
    getMovies(true); // Reinicia y busca
};

// FILTRO GÉNERO: Cargar la lista de géneros desde TMDB al inicio
async function loadGenres() {
    const res = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=es-ES`);
    const data = await res.json();
    data.genres.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.name;
        genreSelect.appendChild(opt); // Añade cada género al select del HTML
    });
}

// EVENTO: Detecta cuando el usuario cambia el género seleccionado
genreSelect.onchange = (e) => {
    currentGenre = e.target.value;
    getMovies(true); // Recarga con el filtro aplicado
};

// EVENTO: Detecta cuando el usuario cambia la puntuación (NUEVO)
ratingSelect.onchange = (e) => {
    currentRating = e.target.value;
    getMovies(true); // Recarga con el filtro aplicado
};

// --- INFINITE SCROLL (CARGA AUTOMÁTICA) ---

/**
 * El IntersectionObserver vigila el div 'scroll-anchor'.
 * Cuando este div aparece en pantalla, significa que el usuario llegó al final.
 */
const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !isLoading) {
        page++; // Aumenta la página
        getMovies(); // Pide más películas (sin resetear el grid)
    }
}, { threshold: 1.0 });

observer.observe(document.getElementById('scroll-anchor')); // Activa el observador

// --- MODO OSCURO (CON PERSISTENCIA) ---

themeBtn.onclick = () => {
    const isLight = document.body.classList.toggle('light-mode'); // Cambia la clase
    localStorage.setItem('theme', isLight ? 'light' : 'dark'); // Guarda en la memoria del navegador
    themeBtn.textContent = isLight ? '☀️' : '🌙'; // Cambia el icono del botón
};

// --- AUTORÍA: FAVORITOS (LOCALSTORAGE) ---

function toggleFavorite(id, title) {
    let favs = JSON.parse(localStorage.getItem('netflix_favs')) || [];
    if (!favs.find(f => f.id === id)) {
        favs.push({id, title}); // Lo añade a la lista
        alert(`${title} añadida a favoritos!`);
    } else {
        favs = favs.filter(f => f.id !== id); // Lo elimina si ya existía
        alert(`${title} eliminada de favoritos.`);
    }
    localStorage.setItem('netflix_favs', JSON.stringify(favs)); // Guarda la lista actualizada
}

/**
 * LÓGICA PARA VOLVER AL INICIO (HOME)
 * Al hacer clic en el logo, regresamos a la vista de películas populares.
 */
homeLogo.onclick = () => {
    // 1. Limpiamos las variables de búsqueda y filtros para que no interfieran
    currentSearch = ''; // Borra el texto de búsqueda guardado
    currentGenre = '';  // Borra el género guardado
    currentRating = ''; // Borra la puntuación guardada
    page = 1;           // Reinicia el contador a la primera página

    // 2. Restauramos los textos y elementos de la interfaz original
    document.getElementById('section-title').textContent = 'Películas Populares'; // Título original
    document.getElementById('scroll-anchor').style.display = 'block'; // Reactiva el scroll infinito
    
    // 3. Limpiamos visualmente los campos del buscador y selectores
    searchInput.value = '';  // Vacía la caja de texto del buscador
    genreSelect.value = '';  // Pone el selector de géneros en la opción por defecto
    ratingSelect.value = ''; // Pone el selector de puntuación en la opción por defecto
    
    // 4. Cargamos de nuevo las películas populares desde cero (reset = true)
    getMovies(true); 
};

// --- INICIALIZACIÓN AL CARGAR LA PÁGINA ---

// Recuperar el modo oscuro/claro guardado
if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-mode');
    themeBtn.textContent = '☀️';
}
loadGenres(); // Carga los géneros en el select
getMovies(); // Carga las primeras películas populares

/**
 * LÓGICA DE AUTORÍA: MOSTRAR FAVORITOS
 * Esta función filtra el grid para mostrar solo las películas que el usuario guardó.
 */
const viewFavsBtn = document.getElementById('view-favorites'); // Referencia al botón del menú

viewFavsBtn.onclick = () => {
    // 1. Obtenemos la lista de favoritos desde el LocalStorage
    const favs = JSON.parse(localStorage.getItem('netflix_favs')) || [];

    if (favs.length === 0) {
        alert("Aún no tienes películas en tu lista de favoritos.");
        return;
    }

    // 2. Limpiamos el grid y el título para mostrar la nueva sección
    movieGrid.innerHTML = ''; 
    document.getElementById('section-title').textContent = 'Mi Lista de Favoritos ❤️';
    
    // 3. Ocultamos el anchor del scroll infinito (porque en favoritos no queremos que cargue más pelis de la API)
    document.getElementById('scroll-anchor').style.display = 'none';

    // 4. Por cada ID guardado en favoritos, pedimos la info a la API para dibujarla
    favs.forEach(async (fav) => {
        try {
            const res = await fetch(`${BASE_URL}/movie/${fav.id}?api_key=${API_KEY}&language=es-ES`);
            const movie = await res.json();
            
            // Reutilizamos la lógica de crear la tarjeta
            const card = document.createElement('div');
            card.classList.add('movie-card');
            card.innerHTML = `<img src="${IMG_PATH + movie.poster_path}" alt="${movie.title}">`;
            card.onclick = () => showMovieDetails(movie.id);
            movieGrid.appendChild(card);
        } catch (err) {
            console.error("Error cargando favorito:", err);
        }
    });
};

/**
 * PERSONALIZACIÓN EXTRA: RULETA ALEATORIA "INTELIGENTE"
 * Esta versión mejorada descarta películas sin información o sin puntuación.
 */
const surpriseBtn = document.getElementById('random-movie'); // Referencia al botón 🎲

surpriseBtn.onclick = async () => {
    // 1. Feedback visual para el usuario
    surpriseBtn.textContent = '🎲 Buscando algo bueno...';
    surpriseBtn.disabled = true;

    try {
        let foundGoodMovie = false; // Bandera para saber si encontramos una peli completa
        let attempts = 0; // Contador para evitar bucles infinitos

        // Bucle de búsqueda: Intentará buscar una peli completa hasta 5 veces
        while (!foundGoodMovie && attempts < 5) {
            attempts++;

            // 2. Filtro de Calidad: 
            // - Solo páginas de la 1 a la 100 (donde están las más conocidas).
            // - vote_count.gte=50: Solo películas que tengan al menos 50 votos (evita pelis raras).
            const randomPage = Math.floor(Math.random() * 100) + 1;
            const url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=es-ES&page=${randomPage}&vote_count.gte=50&include_adult=false`;
            
            const res = await fetch(url);
            const data = await res.json();

            // 3. Elegimos una al azar de la página obtenida
            const randomIndex = Math.floor(Math.random() * data.results.length);
            const movie = data.results[randomIndex];

            // 4. VALIDACIÓN CRÍTICA:
            // Verificamos que la película tenga: Título, Sinopsis (overview) y Póster.
            if (movie && movie.overview && movie.poster_path && movie.vote_average > 0) {
                foundGoodMovie = true; // ¡Encontramos una buena!
                showMovieDetails(movie.id); // La mostramos
            }
        }

        // Si después de 5 intentos no hay nada (muy raro), avisamos
        if (!foundGoodMovie) {
            alert("No encontré una película completa en este momento, ¡intenta otra vez!");
        }

    } catch (err) {
        console.error("Error en la ruleta:", err);
    } finally {
        // 5. Restauramos el botón
        surpriseBtn.textContent = '🎲 Sorpréndeme';
        surpriseBtn.disabled = false;
    }
};