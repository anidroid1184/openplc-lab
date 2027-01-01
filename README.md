# OpenPLC Lab

An open web platform to learn PLC programming from scratch, in Spanish. The name is provisional.

**Open it here:** https://anidroid1184.github.io/openplc-lab/

![OpenPLC Lab home](docs/captura.jpg)

## Why it exists

Learning PLCs usually depends on having the equipment, which is expensive, or on a lab. The idea of this project is to make it more democratic: to simulate the behavior of a PLC in the browser and guide someone who has never seen one, from the basics to the advanced topics.

## What it does

- **Learning path:** 8 levels and 55 stops (30 lessons, 10 3D wiring exercises, 7 programming exercises and 8 reviews), with a robot as a guide. It starts with what an input is and reaches the advanced topics.
- **Interactive devices:** push buttons, sensors, relays, motors, cylinders and more.
- **3D exercises:** a board with a power supply, a PLC, buttons, sensors, lamps, a motor and a cylinder. You join the terminals with wires, watch the current flow, cause a short circuit without danger and repair faults.
- **Free 3D workshop:** you choose the parts and the program, and wire whatever you like.
- **Ladder simulator:** scan cycle, timers, counters and five machines in 3D to control.
- **Profiles:** several people can use the same device, each with their own progress.

## Tour

From the lesson path to the 3D exercises and the simulator:

<table>
<tr>
<td width="50%" valign="top"><img src="docs/tablero3d.jpg" alt="Complete 3D board: three inputs, the PLC and three outputs, with current flowing through the wires"><br><b>3D exercises</b><br>You wire a complete board and the PLC really runs its program.</td>
<td width="50%" valign="top"><img src="docs/cablear.jpg" alt="Connecting a push button: the hint points at the two terminals still to be joined"><br><b>Terminal by terminal</b><br>You tap two terminals to join them. If you get stuck, the hint points at them.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/taller.jpg" alt="Free 3D workshop: a selector switch and three lamps connected as a traffic light"><br><b>Free 3D workshop</b><br>You choose the parts and the program, and try out your ideas.</td>
<td width="50%" valign="top"><img src="docs/perfil.jpg" alt="Profile: stops, study days and progress by level"><br><b>Profile</b><br>Stops, study days and progress by level.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/ruta.jpg" alt="The path: eight levels, each with its color and its stops"><br><b>The path</b><br>Eight levels, each with its color and its stops.</td>
<td width="50%" valign="top"><img src="docs/leccion.jpg" alt="Lessons with devices: you move the box and see when the sensor signal changes"><br><b>Lessons with devices</b><br>You move the box and see when the sensor signal changes.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/actuador.jpg" alt="Actuators in action: the solenoid valve lets the air through and the cylinder pushes"><br><b>Actuators in action</b><br>The solenoid valve lets the air through and the cylinder pushes.</td>
<td width="50%" valign="top"><img src="docs/lab.jpg" alt="Ladder simulator: a traffic light with timers, running live"><br><b>Ladder simulator</b><br>A traffic light with timers, running live.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/tanque.jpg" alt="Exercises that check themselves: the program is tested on a fresh machine and says what it achieved"><br><b>Exercises that check themselves</b><br>The program is tested on a fresh machine and says what it achieved.</td>
</tr>
</table>

## How it is made

Plain JavaScript, with no build step and no server. The 3D scenes use [three.js](https://threejs.org) (MIT license), included in `lib/`, and load only when you open an exercise. If the device cannot show 3D, the simulator uses its 2D drawing.

The engine repeats the cycle of a PLC: it reads the inputs, solves the diagram and writes the outputs. Profiles are saved in the browser; there are no accounts.

| File | What it does |
| --- | --- |
| `course.js` | Levels, lessons and questions |
| `devices.js` | Interactive devices |
| `engine.js` | PLC engine, machines and the tests of each exercise |
| `ladder.js` | Drawing of the ladder diagram |
| `lab.js` | Editor and simulator |
| `tablero.js` | Board circuit, programs and 3D exercises |
| `taller3d.js` | 3D stage, parts and machines |
| `practica3d.js` | Steps of the 3D exercises and the free workshop |
| `lib/` | three.js 0.170 and its license |
| `main.js` | Path, lessons and profiles |
| `style.css` | Styles |

## Install and run

There is nothing to install or build. You only need [Git](https://git-scm.com) and a browser.

```sh
git clone https://github.com/anidroid1184/openplc-lab.git
cd openplc-lab
```

Double-click `index.html` to open it. You can also download the ZIP from the **Code** button on GitHub.

## Make your own version

1. Fork this repository on GitHub.
2. In your copy, open **Settings > Pages**, choose **Deploy from a branch**, the `main` branch and the `/ (root)` folder, and save.
3. In a minute or two it will be at `https://your-username.github.io/openplc-lab/`. From then on, every push to `main` updates it.

To change or add lessons, edit `course.js`: each level in `UNITS` has a name, a color and its stops. The kinds of steps (explanation, activity, question, sort, match and ladder) are defined at the start of the file. In the questions, the first option is the correct one; the app shuffles them.

The 3D exercises are in `TALLER`, inside `tablero.js`: each one says which stop it comes after, which parts it includes, which wires solve it (`sol`) and which tests it must pass (`cases`).

## Status

Online and ready to practice. Profiles and progress are saved only in the browser. The teaching content still needs to be reviewed by someone with PLC experience.

## Contributing and security

Every change goes through a pull request with automatic checks: commit messages, versions, secrets, vulnerable packages and code analysis. [CONTRIBUTING.md](CONTRIBUTING.md) explains the rules and [SECURITY.md](SECURITY.md) how to report a vulnerability.

## Roadmap

- [ ] Improve the design of the platform and the lessons.
- [ ] A web service with sign-up, so each student has an account.
- [ ] Progress tracking from any device.
