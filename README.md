# Lolo sobre ruedas · Versión 3 de revisión

Descomprimí todo en una carpeta. Abrí index.html y pulsá ¡Jugar! Para probar desde un servidor local, ejecutá python -m http.server 8000 --bind 127.0.0.1 en esa carpeta y abrí http://127.0.0.1:8000/.

La aventura original de plataformas (LOLO-sobre-ruedas.html) ya está incluida en esta carpeta, sin modificar su contenido. Contiene 30 niveles y en celulares solicita girar a horizontal. Para volver al salón desde ese juego, usá Atrás en el navegador. Los otros tres juegos se pueden usar en vertical.

Cuando se apruebe la publicación, subí la carpeta completa a un servidor estático, respetando nombres, mayúsculas y assets/. Usá index.html como entrada. Probá las cuatro tarjetas antes de enlazar desde el catálogo.

## Juegos nuevos
- Skate Park. Flechas para cambiar de carril, espacio para saltar. Las rampas dan 25 puntos y un salto automático. Las estrellas suman 10. Tres corazones, 32 segundos.
- Atrapa Regalos. Mantené las flechas o arrastrá a Lolo en la pantalla. Cada objeto suma 10 y el tipo con halo suma 20. Sin penalización por perder regalos. 30 segundos.
- Flipper. Espacio lanza la bola, flechas accionan las paletas. Cada estrella suma 100 y la iluminada suma 200. Un golpe ascendente de paleta suma 100. Tres bolas y 55 segundos por nivel.
- Ocho niveles por minijuego. La barra muestra los puntos del nivel y su meta. En Skate y Regalos la meta sube de 40 a 110 de diez en diez. En Flipper sube de 500 a 1200 de cien en cien. Cada nivel recupera el tiempo y las vidas. Reintentar conserva los puntos de los niveles superados. Reiniciar vuelve al primero.
- En celular usá los botones inferiores. Pausá con P, Escape o II para reiniciar. ☰ vuelve a la selección.

HTML, CSS y JavaScript propios, sin dependencias externas. Imagen original de Lolo provista por Pablin. Los juegos nuevos guardan únicamente el mejor puntaje por juego en localStorage si el navegador lo permite. Al abrir archivos locales la persistencia puede variar. Sin cuentas, anuncios, compras ni seguimiento.

