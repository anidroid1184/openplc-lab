# OpenPLC Lab

Plataforma web abierta para aprender a programar PLC desde cero, en español. El nombre es provisional.

**Ábrela aquí:** https://anidroid1184.github.io/openplc-lab/

## Qué hace

- **Ruta de aprendizaje:** 8 niveles y 45 paradas (30 lecciones, 7 prácticas y 8 repasos), con un robot guía. Empieza por qué es una entrada y llega a los temas avanzados.
- **Dispositivos interactivos:** pulsadores, sensores, relés, motores, cilindros y más.
- **Simulador ladder:** ciclo de scan, temporizadores, contadores y cinco máquinas para controlar.
- **Perfiles:** varias personas pueden usar el mismo equipo, cada una con su avance.

## Cómo está hecho

JavaScript puro, sin compilación ni servidor. El motor repite el ciclo de un PLC: lee las entradas, resuelve el diagrama y escribe las salidas. Los perfiles se guardan en el navegador; no hay cuentas.

| Archivo | Qué hace |
| --- | --- |
| `course.js` | Niveles, lecciones y preguntas |
| `devices.js` | Dispositivos interactivos |
| `engine.js` | Motor del PLC, máquinas y pruebas de cada práctica |
| `ladder.js` | Dibujo del diagrama ladder |
| `lab.js` | Editor y simulador |
| `main.js` | Ruta, lecciones y perfiles |
| `style.css` | Estilos |

## Abrirla en tu equipo

Descarga el repositorio y abre `index.html` en el navegador. Cada push a `main` actualiza la página.

## Estado

En línea y lista para practicar. El contenido didáctico todavía necesita la revisión de alguien con experiencia en PLC.
