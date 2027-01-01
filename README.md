# OpenPLC Lab

Plataforma web abierta para aprender a programar PLC desde cero, en español. El nombre es provisional.

**Ábrela aquí:** https://anidroid1184.github.io/openplc-lab/

![Portada de OpenPLC Lab](docs/captura.jpg)

## Por qué existe

Aprender PLC suele depender de tener el equipo, que es costoso, o de un laboratorio. La idea de este proyecto es hacerlo más democrático: simular el comportamiento de un PLC en el navegador y llevar de la mano a quien nunca ha visto uno, desde los fundamentos hasta lo avanzado.

## Qué hace

- **Ruta de aprendizaje:** 8 niveles y 55 paradas (30 lecciones, 10 prácticas de cableado 3D, 7 prácticas de programación y 8 repasos), con un robot guía. Empieza por qué es una entrada y llega a los temas avanzados.
- **Dispositivos interactivos:** pulsadores, sensores, relés, motores, cilindros y más.
- **Prácticas 3D:** un tablero con fuente, PLC, botones, sensores, lámparas, motor y cilindro. Unes los bornes con cables, ves correr la corriente, provocas un cortocircuito sin peligro y reparas averías.
- **Taller 3D libre:** eliges las piezas y el programa, y cableas lo que quieras.
- **Simulador ladder:** ciclo de scan, temporizadores, contadores y cinco máquinas en 3D para controlar.
- **Perfiles:** varias personas pueden usar el mismo equipo, cada una con su avance.

## Recorrido

De la ruta de lecciones a las prácticas 3D y el simulador:

<table>
<tr>
<td width="50%" valign="top"><img src="docs/tablero3d.jpg" alt="Tablero 3D completo: tres entradas, el PLC y tres salidas, con la corriente corriendo por los cables"><br><b>Prácticas 3D</b><br>Cableas un tablero completo y el PLC ejecuta su programa de verdad.</td>
<td width="50%" valign="top"><img src="docs/cablear.jpg" alt="Conectar un pulsador: la pista señala los dos bornes que faltan por unir"><br><b>Borne por borne</b><br>Tocas dos bornes para unirlos. Si te atascas, la pista los señala.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/taller.jpg" alt="Taller 3D libre: un selector y tres lámparas conectadas como semáforo"><br><b>Taller 3D libre</b><br>Eliges las piezas y el programa, y pruebas tus ideas.</td>
<td width="50%" valign="top"><img src="docs/perfil.jpg" alt="Perfil: paradas, días de estudio y avance por nivel"><br><b>Perfil</b><br>Paradas, días de estudio y avance por nivel.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/ruta.jpg" alt="La ruta: ocho niveles, cada uno con su color y sus paradas"><br><b>La ruta</b><br>Ocho niveles, cada uno con su color y sus paradas.</td>
<td width="50%" valign="top"><img src="docs/leccion.jpg" alt="Lecciones con dispositivos: mueves la caja y ves cuándo cambia la señal del sensor"><br><b>Lecciones con dispositivos</b><br>Mueves la caja y ves cuándo cambia la señal del sensor.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/actuador.jpg" alt="Actuadores en acción: la electroválvula deja pasar el aire y el cilindro empuja"><br><b>Actuadores en acción</b><br>La electroválvula deja pasar el aire y el cilindro empuja.</td>
<td width="50%" valign="top"><img src="docs/lab.jpg" alt="Simulador ladder: un semáforo con temporizadores, corriendo en vivo"><br><b>Simulador ladder</b><br>Un semáforo con temporizadores, corriendo en vivo.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/tanque.jpg" alt="Prácticas que se revisan solas: el programa se prueba en una máquina nueva y dice qué cumplió"><br><b>Prácticas que se revisan solas</b><br>El programa se prueba en una máquina nueva y dice qué cumplió.</td>
</tr>
</table>

## Cómo está hecho

JavaScript puro, sin compilación ni servidor. Las escenas 3D usan [three.js](https://threejs.org) (licencia MIT), incluida en `lib/`, y se cargan solo cuando abres una práctica. Si el equipo no puede mostrar 3D, el simulador usa su dibujo 2D.

El motor repite el ciclo de un PLC: lee las entradas, resuelve el diagrama y escribe las salidas. Los perfiles se guardan en el navegador; no hay cuentas.

| Archivo | Qué hace |
| --- | --- |
| `course.js` | Niveles, lecciones y preguntas |
| `devices.js` | Dispositivos interactivos |
| `engine.js` | Motor del PLC, máquinas y pruebas de cada práctica |
| `ladder.js` | Dibujo del diagrama ladder |
| `lab.js` | Editor y simulador |
| `tablero.js` | Circuito del tablero, programas y prácticas 3D |
| `taller3d.js` | Escenario, piezas y máquinas en 3D |
| `practica3d.js` | Pasos de las prácticas 3D y taller libre |
| `lib/` | three.js 0.170 y su licencia |
| `main.js` | Ruta, lecciones y perfiles |
| `style.css` | Estilos |

## Instalar y ejecutar

No hay nada que instalar ni compilar. Solo necesitas [Git](https://git-scm.com) y un navegador.

```sh
git clone https://github.com/anidroid1184/openplc-lab.git
cd openplc-lab
```

Abre `index.html` con doble clic. También puedes bajar el ZIP desde el botón **Code** de GitHub.

## Haz tu propia versión

1. Haz un fork de este repositorio en GitHub.
2. En tu copia, abre **Settings > Pages**, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`, y guarda.
3. En uno o dos minutos queda en `https://tu-usuario.github.io/openplc-lab/`. Desde ahí, cada push a `main` la actualiza.

Para cambiar o agregar lecciones, edita `course.js`: cada nivel de `UNITS` tiene nombre, color y sus paradas. Los tipos de paso (explicación, actividad, pregunta, ordenar, emparejar y ladder) están definidos al comienzo del archivo. En las preguntas, la primera opción es la correcta; la app las mezcla.

Las prácticas 3D están en `TALLER`, dentro de `tablero.js`: cada una dice después de qué parada va, qué piezas trae, qué cables la resuelven (`sol`) y qué pruebas debe pasar (`cases`).

## Estado

En línea y lista para practicar. Los perfiles y el avance se guardan solo en el navegador. El contenido didáctico todavía necesita la revisión de alguien con experiencia en PLC.

## Planes a futuro

- [ ] Mejorar el diseño de la plataforma y de las lecciones.
- [ ] Servicio web de registro, para que cada estudiante tenga su cuenta.
- [ ] Seguimiento del progreso desde cualquier equipo.
