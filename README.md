# Copyminute Games

Web estática de https://copyminutegames.top/.

## Publicación en GitHub Pages

Los archivos se sirven directamente desde la raíz del repositorio.

En Settings → Pages, configura Deploy from a branch, rama main, carpeta / (root). El dominio personalizado es copyminutegames.top. Guarda la configuración y activa Enforce HTTPS cuando GitHub lo permita.

CNAME conserva el dominio personalizado. .nojekyll permite servir los archivos estáticos sin procesarlos con Jekyll.

## Contenido

index.html es la portada y privacidad.html contiene el aviso de privacidad. site.css, site.js y assets deben permanecer junto a esas páginas.

El selector ES/EN funciona en ambas páginas. Los enlaces definitivos de Wreckdash se configuran al comienzo de site.js.

## Vista previa local

Ejecuta python3 -m http.server 8000 desde esta carpeta y abre http://localhost:8000.
