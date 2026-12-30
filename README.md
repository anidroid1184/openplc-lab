# OpenPLC (nombre provisional)

Plataforma web abierta para aprender PLC desde cero, en español.

Una ruta de niveles de colores, con lecciones cortas y un robot guía, va de los fundamentos a los temas avanzados.

- 8 niveles y 45 paradas: 30 lecciones, 7 prácticas y 8 repasos.
- Dispositivos interactivos: pulsadores, sensores, relés, motores, cilindros y más.
- Simulador ladder con ciclo de scan, temporizadores, contadores y cinco máquinas.
- Perfiles locales: el avance se guarda en el navegador. No hay cuentas ni servidor.

## Abrirlo

No necesita instalación ni compilación. Abre `index.html` en el navegador.

## Publicarlo en GitHub Pages

En **Settings > Pages**, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `course.js` | Niveles, lecciones y preguntas |
| `devices.js` | Dispositivos interactivos |
| `engine.js` | Motor del PLC, máquinas y pruebas de cada práctica |
| `ladder.js` | Dibujo del diagrama ladder |
| `lab.js` | Editor y simulador |
| `main.js` | Ruta, lecciones y perfiles |
| `style.css` | Estilos |

El contenido didáctico todavía necesita la revisión de alguien con experiencia en PLC.
