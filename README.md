# 🎬 Netflix Clone - Proyecto Profesional TMDB

## 📝 Descripción del Proyecto
Este proyecto es una plataforma de streaming funcional inspirada en Netflix. Permite a los usuarios explorar películas populares, buscar títulos específicos en tiempo real, filtrar por géneros o puntuación, y ver detalles profundos como el reparto y tráilers oficiales. El objetivo principal es demostrar habilidades avanzadas en el desarrollo Frontend y el consumo de APIs externas.

## 🛠️ Tecnologías Utilizadas
- **HTML5 Semántico:** Para una estructura accesible y bien organizada.
- **CSS3 Avanzado:** Uso de **Grid Layout**, **Flexbox**, **Variables nativas** para el Dark/Light Mode y **Media Queries** para un diseño 100% responsive.
- **JavaScript Vanilla (ES6+):** Implementación de lógica asíncrona (`Async/Await`), manipulación dinámica del DOM y almacenamiento local (`LocalStorage`).
- **API de TMDB:** Fuente de datos oficial para películas, series, imágenes y videos.

## 🚀 Cómo ejecutar el proyecto
1. **Descarga o Clona** el repositorio en tu computadora.
2. Asegúrate de tener los archivos `index.html`, `style.css` y `script.js` en la misma carpeta.
3. Abre el archivo `index.html` directamente en tu navegador o utiliza la extensión **Live Server** en VS Code para una mejor experiencia.
4. ¡Listo! La aplicación cargará automáticamente las películas desde la API.

## 🔑 Explicación del uso de la API TMDB
Para este proyecto se utilizó la API de **The Movie Database (TMDB)**. 
- Se configuró una `API_KEY` personal para autenticar las peticiones.
- Se consultaron múltiples *endpoints* de forma simultánea (usando `Promise.all`) para obtener: información básica, créditos del reparto y videos de YouTube asociados a cada película.
- El sistema de imágenes utiliza la ruta base `https://image.tmdb.org/t/p/w500` para mostrar pósters en alta resolución.

## 🤖 Código Comentado con Ayuda de IA
Como parte de un proceso de aprendizaje guiado, este proyecto utiliza **Inteligencia Artificial como Mentor Educativo**. 
- **Cada línea de código** en los archivos HTML, CSS y JS ha sido comentada detalladamente para explicar su propósito técnico.
- La IA ayudó a desglosar conceptos complejos como el **Intersection Observer** (para el Scroll Infinito) y el manejo de errores en peticiones asíncronas, asegurando que el desarrollador comprenda el "por qué" de cada decisión técnica.

## 🌟 Evidencia de personalización propia (Autoría)
Para diferenciar este proyecto y demostrar un dominio avanzado de la lógica, se implementaron las siguientes funciones:

1. **Sistema de Favoritos ❤️:** Persistencia de datos mediante `LocalStorage` para que el usuario guarde su propia lista de películas.
2. **Ruleta "Sorpréndeme" 🎲:** Algoritmo de búsqueda aleatoria con filtros de calidad (valida póster, sinopsis y votos).
3. **Navegación Circular Inteligente (Home Logo) 🏠:** Implementación de un sistema de "Reinicio de Estado". Al hacer clic en el logo de Netflix, la aplicación limpia automáticamente todos los filtros, búsquedas y páginas, devolviendo al usuario al inicio sin recargar la pestaña (estilo Single Page Application). Esto demuestra manejo de estados globales en JavaScript.
4. **Modo Dual con Memoria:** Persistencia del tema visual elegido por el usuario.

---
**Desarrollado con fines educativos-Danna Valentina Ruíz Rodríguez-2026**