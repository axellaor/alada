# ALADA · vuelo diario

En GitHub Pages selecciona la rama `main` y la carpeta `/docs` en Settings → Pages → Deploy from a branch. El único archivo de juego necesario es `docs/index.html`. Funciona sin API, cuentas ni claves. Conserva los créditos de datos en Ayuda y la licencia VT323 al final del HTML.

## Servicio social opcional

Probado con Node 26.12.1, sin módulos externos. En Git Bash desde la raíz:

```sh
LOCAL=1 node api/server.mjs
```

Abre http://127.0.0.1:8787/ . En producción, sirve `api/server.mjs` desde un servicio Node con HTTPS y volumen persistente para SQLite. `DB` es la ruta de la base, `PORT` el puerto, `HOST` la interfaz (por defecto 127.0.0.1), `SITE` el origen exacto sin ruta, por ejemplo `https://usuario.github.io`. No habilites `LOCAL` en producción. Sustituye `const PUBLIC_API='';` en `docs/index.html` por la URL HTTPS de la API sin barra final. No publiques la base ni secretos. Verifica GET /stats y GET /rank. Antes de abrirlo al público, configura límites de peticiones en el proxy, revisa las condiciones de reutilización de datos y publica el aviso de privacidad aplicable.

El día cambia según Europe/Madrid. La clasificación recibe, solo por decisión del jugador, un identificador aleatorio, la fecha y siete pares pregunta/especie (null si se pasa). El servidor recalcula la puntuación y conserva un resumen diario seudónimo, votos agregados y un código público. No recibe lo tecleado. El límite es por identificador local; no es una competición con protección contra trampas. El código local de comparación es autodeclarado. La tabla muestra los primeros 100 resultados del día. El archivo son 14 jornadas de práctica sin puntuación pública.

Para cada pregunta, el cliente y el servidor mezclan el centro del quintil iNaturalist y el percentil inverso de frecuencia de respuestas anteriores (rango medio en empates), con peso comunitario `0.7*n/(n+50)`. Los votos de hoy no alteran las puntuaciones de hoy. Si no hay datos se usa iNaturalist. El servidor prevalece si la partida empezó sin conexión. `api/catalog.json` es la tabla precalculada de identificadores y niveles base del mismo catálogo: debes regenerarla al modificar la baraja.

Idiomas: castellano, catalán, gallego y euskera. Las letras se evalúan respecto al nombre en castellano para que el reto sea igual. Los nombres sin traducción muestran el científico. Fuentes: iNaturalist (incluida locale=eu), AVONET, EltonTraits y SEO/BirdLife; detalles y enlaces en Cómo jugar. Revisar traducciones con hablantes antes de presentar la versión como definitiva.
