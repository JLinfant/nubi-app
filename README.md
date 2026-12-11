# Nubi: app de pruebas (PWA)

App web instalable de Nubi para la primera ronda de pruebas (15 a 20 personas).

- `src/` capa de app: estilos móviles, bienvenida y consentimiento, registro antes/después de respirar, ánimo del día, encuesta (día 5), resumen anónimo para compartir, recordatorios .ics, service worker y manifest.
- `src/resultados.html` página para quien organiza la prueba: pegas los mensajes de los testers y te da promedios, tabla y CSV.
- `build.py` toma el prototipo más reciente y le agrega la capa de app:
  `python3 build.py ../nubi/index.html dist`
- `dist/` lo que se publica (GitHub Pages).

Privacidad (público 12+): no se pide nombre, correo ni ubicación; un código aleatorio identifica al tester; todo se guarda en el teléfono y el tester comparte su resumen a mano. Para menores de 18 se pide que la madre, el padre o el tutor acepte (a los 12 años aplica COPPA en EE. UU.).
