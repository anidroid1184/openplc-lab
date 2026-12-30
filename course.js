// Course content. In q(), the first option is the right one; the player shuffles them.
const say = (h, p, dev) => ({ t: 'say', h, p, dev });
const act = (h, p, dev, goal, ok) => ({ t: 'act', h, p, dev, goal, ok });
const q = (h, o, why, pic) => ({ t: 'q', h, o, why, pic });
const sort = (h, bins, items) => ({ t: 'sort', h, bins, items });
const match = (h, pairs) => ({ t: 'match', h, pairs });
const order = (h, items, why) => ({ t: 'order', h, items, why });
const lad = (h, p, prog, ins, outs, goal, ok) => ({ t: 'lad', h, p, prog, ins, outs, goal, ok });
const L_ = (id, name, sub, steps) => ({ id, name, sub, steps });
const LAB = (lab, name, sub) => ({ id: 'lab-' + lab, lab, name, sub });
const REV = (id, name = 'Repaso') => ({ id, rev: 1, name, sub: 'Preguntas mezcladas de todo este nivel.' });
const io = (a, n, type = 'push', x = {}) => ({ a, n, type, ...x });

const UNITS = [
{ name: '¿Qué es un PLC?', sub: 'Empieza aquí, aunque nunca hayas visto uno', c: '#1f63f0', deco: [['farol', 10], ['plc', 1], ['scan', 0]], nodes: [
  L_('u1a', 'Sentir, decidir, actuar', 'La idea detrás de toda máquina automática.', [
    say('Una máquina que se maneja sola', 'Un farol de la calle se enciende al anochecer y nadie lo toca. Mueve la luz del día y mira qué pasa.', 'farol'),
    act('Haz que se encienda', 'Baja la luz del día hasta que el farol se encienda solo.', 'farol', v => v < 35, 'El farol <b>sintió</b> que estaba oscuro, <b>decidió</b> y <b>actuó</b>.'),
    order('Pon en orden lo que hizo el farol', ['Sentir: mide la luz', 'Decidir: ¿está oscuro?', 'Actuar: enciende la lámpara'], 'Toda máquina automática repite estos tres pasos.'),
    q('En un ascensor, ¿qué parte <b>siente</b>?', ['El botón que presionas', 'El motor que sube la cabina', 'La luz del techo'], 'El botón le avisa al ascensor que alguien quiere subir. El motor es quien actúa.'),
    say('¿Y quién decide?', 'En una fábrica, casi siempre decide un <b>PLC</b>: un controlador lógico programable. Es una computadora resistente que recibe avisos, sigue tu programa y da órdenes.', 'plc'),
    q('¿Qué hace un PLC?', ['Recibe avisos, decide según un programa y da órdenes', 'Guarda energía para la fábrica', 'Reemplaza a los motores'], 'El PLC decide. La fuerza la ponen los motores, las válvulas y otros actuadores.')]),
  L_('u1b', 'Las partes de un PLC', 'Fuente, CPU, entradas y salidas.', [
    act('Conoce sus cuatro partes', 'Toca cada módulo para saber qué hace. Termina en las <b>salidas</b>.', 'plc', v => v === 3, 'Fuente, CPU, entradas y salidas: con eso ya funciona un PLC.'),
    match('Une cada parte con su trabajo', [['Fuente', 'Da los 24 V'], ['CPU', 'Ejecuta el programa'], ['Entradas', 'Reciben señales'], ['Salidas', 'Mandan órdenes']]),
    q('Conectas un botón al PLC. ¿A qué módulo va el cable?', ['Entradas', 'Salidas', 'CPU'], 'El botón le da información al PLC. Todo lo que informa entra por el módulo de entradas.', ['push', false]),
    q('Conectas una lámpara. ¿A qué módulo va?', ['Salidas', 'Entradas', 'Fuente'], 'La lámpara obedece una orden del PLC, así que va en una salida.', ['lampara', true]),
    q('Si se daña la CPU, ¿qué pierdes?', ['La capacidad de decidir', 'Solo las luces', 'Solo los botones'], 'Sin CPU nadie ejecuta el programa, aunque los botones y motores estén bien.')]),
  L_('u1c', 'El ciclo de scan', 'Cómo piensa el PLC, una y otra vez.', [
    say('Tres pasos, sin parar', 'El PLC no hace todo a la vez. Lee las entradas, ejecuta el programa y escribe las salidas. Luego vuelve a empezar. A esa vuelta se le llama <b>ciclo de scan</b>.', 'scan'),
    act('Da dos vueltas completas', 'Avanza paso a paso hasta empezar el ciclo 3.', 'scan', v => v >= 6, 'Un PLC real suele dar cada vuelta en unos pocos milisegundos.'),
    order('Ordena el ciclo', ['Leer entradas', 'Ejecutar programa', 'Escribir salidas'], 'Primero mira, luego piensa y al final actúa.'),
    q('Presionas un botón justo después de que el PLC leyó las entradas. ¿Cuándo se entera?', ['En la siguiente vuelta', 'Al instante', 'Nunca'], 'Durante el programa usa la foto que tomó al inicio. El cambio aparece en la próxima lectura.'),
    q('¿Qué pasa si un pulso dura menos que una vuelta?', ['El PLC puede no verlo', 'El PLC se apaga', 'Siempre lo cuenta doble'], 'Si aparece y desaparece entre dos lecturas, se pierde. Por eso existen entradas rápidas.')]),
  REV('u1r')] },

{ name: 'Entradas', sub: 'Los sentidos de la máquina', c: '#00798a', deco: [['push', false], ['foto', 50], ['temp', 60]], nodes: [
  L_('u2a', '¿Qué es una entrada?', 'La información que llega al PLC.', [
    say('Una entrada es un aviso', 'Es una señal que llega al PLC desde afuera: alguien presionó un botón, pasó una caja, subió la temperatura.', 'push'),
    act('Envía tu primer aviso', 'Mantén presionado el botón y mira la señal.', 'push', v => v, 'Con el botón presionado llega voltaje y el PLC lee un <b>1</b>. Al soltarlo, lee un <b>0</b>.'),
    q('¿Cuál de estos es una entrada?', ['Un sensor de temperatura', 'Un motor', 'Una sirena'], 'El sensor informa. El motor y la sirena obedecen.'),
    sort('¿Informa al PLC o recibe órdenes?', ['Informa (entrada)', 'Obedece (salida)'], [['Pulsador', 0], ['Lámpara', 1], ['Sensor de nivel', 0], ['Motor', 1], ['Selector', 0], ['Electroválvula', 1]]),
    q('La entrada lee 0. ¿Qué significa?', ['No está llegando voltaje', 'El PLC está dañado', 'La temperatura es cero'], 'En una entrada digital, 0 significa sin voltaje y 1 con voltaje.')]),
  L_('u2b', 'Digital o analógica', 'Dos preguntas distintas: ¿sí o no?, ¿cuánto?', [
    say('Digital: sí o no', 'Una señal <b>digital</b> solo tiene dos valores: 0 o 1. Un selector está en una posición o en la otra.', 'selector'),
    say('Analógica: ¿cuánto?', 'Una señal <b>analógica</b> puede tomar muchos valores. Mueve la temperatura y mira cómo cambia la corriente poco a poco.', 'temp'),
    act('Consigue 50 °C', 'Ajusta la temperatura entre 48 y 52 °C.', 'temp', v => v >= 48 && v <= 52, 'A mitad de escala, la corriente es 12 mA: la mitad entre 4 y 20.'),
    sort('¿Qué tipo de señal es?', ['Digital', 'Analógica'], [['¿La puerta está cerrada?', 0], ['Peso de un camión', 1], ['¿Hay una caja?', 0], ['Presión de una tubería', 1], ['Botón de arranque', 0], ['Velocidad del viento', 1]]),
    q('Quieres saber si el tanque está al 37 % o al 82 %. ¿Qué necesitas?', ['Una entrada analógica', 'Una entrada digital', 'Una salida digital'], 'Una digital solo diría lleno o no lleno. Para saber cuánto, necesitas una analógica.', ['nivel', 37])]),
  L_('u2c', 'Pulsadores y selectores', 'Las entradas que usan las personas.', [
    say('El pulsador vuelve solo', 'Un <b>pulsador</b> tiene un resorte. La señal dura mientras lo presionas.', 'push'),
    say('El selector se queda', 'Un <b>selector</b> se queda donde lo dejas. Sirve para elegir modos, como Manual y Automático.', 'selector'),
    act('Deja el selector en 1', 'Gíralo y suéltalo. La señal no se pierde.', 'selector', v => v, 'No hizo falta sostenerlo: el selector mantiene su posición.'),
    q('Para elegir entre Manual y Automático conviene un…', ['Selector', 'Pulsador', 'Sensor'], 'El modo tiene que mantenerse sin que nadie lo sostenga.'),
    q('El timbre de una casa se comporta como un…', ['Pulsador', 'Selector', 'Sensor de nivel'], 'Suena mientras lo presionas y vuelve solo.'),
    match('Une cada caso con su dispositivo', [['Arrancar una máquina', 'Pulsador verde'], ['Elegir un modo', 'Selector'], ['Detenerla en una emergencia', 'Paro tipo hongo']])]),
  L_('u2d', 'Contactos NA y NC', 'Un mismo botón, dos formas de avisar.', [
    say('Normalmente abierto (NA)', 'En reposo está abierto y no pasa corriente. Al presionarlo, se cierra. En inglés se llama NO, de <i>normally open</i>.', 'push'),
    say('Normalmente cerrado (NC)', 'Es al revés: en reposo ya pasa corriente. Al presionarlo, la corta.', 'pushnc'),
    act('Corta la señal', 'Presiona el botón NC hasta que la entrada lea 0.', 'pushnc', v => v, 'Presionado da 0 y en reposo da 1.'),
    q('Nadie toca un botón NC. ¿Qué lee el PLC?', ['1', '0', 'Un valor intermedio'], '“Normalmente” se refiere al reposo. En reposo, el NC está cerrado y deja pasar.', ['pushnc', false]),
    q('¿Por qué el botón de parada se conecta NC?', ['Porque un cable roto también detiene la máquina', 'Porque es más barato', 'Porque gasta menos energía'], 'Si el cable se rompe, la señal cae a 0, igual que al presionar parada. La falla es segura.'),
    sort('Con el botón en reposo, ¿qué lee el PLC?', ['Lee 0', 'Lee 1'], [['Arranque NA', 0], ['Parada NC', 1], ['Timbre NA', 0], ['Paro de emergencia NC', 1]])]),
  L_('u2e', 'Sensores de presencia', 'Detectan objetos sin ayuda de nadie.', [
    act('Final de carrera', 'Es un interruptor con palanca. Mueve la caja hasta que la empuje.', 'limit', v => v > 60, 'Detecta <b>por contacto</b>. Es simple y resistente, pero se desgasta.'),
    act('Sensor inductivo', 'Detecta sin tocar. Prueba los materiales y encuentra el que ve.', 'inductivo', v => v === 1, 'El inductivo solo detecta <b>metales</b>.'),
    act('Sensor capacitivo', 'Prueba los mismos materiales. Termina con el vaso de agua.', 'capacitivo', v => v === 3, 'El capacitivo detecta casi todo: metal, plástico, líquidos, granos.'),
    act('Sensor fotoeléctrico', 'Usa un rayo de luz. Mueve la caja hasta cortarlo.', 'foto', v => v > 38 && v < 66, 'Detecta a distancia y sin tocar. El polvo en el lente puede engañarlo.'),
    match('¿Qué sensor usarías?', [['Contar tapas de metal', 'Inductivo'], ['Nivel de granos a través del plástico', 'Capacitivo'], ['Cajas a dos metros', 'Fotoeléctrico'], ['Tope al final de un riel', 'Final de carrera']]),
    q('Un inductivo no ve las botellas plásticas. ¿Qué haces?', ['Usar uno fotoeléctrico o capacitivo', 'Subir el voltaje', 'Cambiar el PLC'], 'No está dañado: ese tipo de sensor solo detecta metal.', ['inductivo', 2])]),
  L_('u2f', 'Sensores que miden', 'Temperatura, nivel, presión y 4–20 mA.', [
    say('De la realidad a la corriente', 'Un <b>transmisor</b> convierte lo que mide en una corriente entre 4 y 20 mA. Mueve el nivel.', 'nivel'),
    act('Llena el tanque al 100 %', '¿Cuántos mA envía cuando está lleno?', 'nivel', v => v >= 99, 'Lleno son 20 mA y vacío son 4 mA.'),
    q('¿Por qué empieza en 4 mA y no en 0?', ['Para distinguir “vacío” de “cable roto”', 'Para gastar más energía', 'Porque el PLC no sabe leer 0'], 'Si llegan 0 mA, algo falló. Un tanque vacío de verdad envía 4 mA.'),
    q('Un sensor de 0 a 100 °C envía 12 mA. ¿Qué temperatura hay?', ['50 °C', '12 °C', '60 °C'], '12 mA es la mitad entre 4 y 20, así que la temperatura también está a la mitad.', ['temp', 50]),
    match('Une cada variable con su sensor', [['Temperatura', 'Termopar o PT100'], ['Nivel', 'Ultrasónico'], ['Peso', 'Celda de carga'], ['Giro de un eje', 'Encoder']])]),
  REV('u2r')] },

{ name: 'Actuadores', sub: 'Los músculos de la máquina', c: '#d3470c', deco: [['motor', true], ['cilindro', true], ['lampara', true]], nodes: [
  L_('u3a', '¿Qué es un actuador?', 'La parte que convierte una orden en acción.', [
    say('De la orden a la acción', 'Una <b>salida</b> es la orden que envía el PLC. El <b>actuador</b> es quien la cumple: se mueve, calienta, ilumina o suena.', 'lampara'),
    act('Da tu primera orden', 'Pon la salida en 1.', 'lampara', v => v, 'La salida es la señal. La lámpara es el actuador.'),
    sort('¿Sensor o actuador?', ['Sensor', 'Actuador'], [['Bomba de agua', 1], ['Fotocelda', 0], ['Resistencia que calienta', 1], ['Termopar', 0], ['Cilindro neumático', 1], ['Final de carrera', 0]]),
    q('¿Qué convierte un motor?', ['Electricidad en movimiento', 'Movimiento en información', 'Luz en electricidad'], 'Los actuadores convierten energía en una acción física.', ['motor', true]),
    q('El PLC pone la salida en 1 pero la lámpara no enciende. ¿Qué revisas primero?', ['El cable, la alimentación y la lámpara', 'El botón de arranque', 'Cambiar todo el PLC'], 'La orden salió. El problema está entre la salida y el actuador.')]),
  L_('u3b', 'Luces, alarmas y relés', 'Los actuadores más simples.', [
    act('Señales para personas', 'Haz sonar la alarma.', 'sirena', v => v, 'Las luces y sirenas informan a quienes trabajan cerca.'),
    say('Una señal pequeña mueve una grande', 'Un <b>relé</b> es un interruptor que se cierra con un electroimán. Con 24 V controla un circuito de 120 V sin que se toquen.', 'rele'),
    act('Cierra el contacto', 'Energiza la bobina y observa el circuito de 120 V.', 'rele', v => v, 'La bobina atrae la palanca, el contacto cierra y el foco enciende.'),
    q('¿Para qué sirve un relé?', ['Controlar una carga mayor con una señal pequeña', 'Medir temperatura', 'Guardar el programa'], 'Además, separa eléctricamente el PLC de la carga.'),
    match('Colores comunes en un tablero', [['Rojo', 'Falla o emergencia'], ['Amarillo', 'Advertencia'], ['Verde', 'Operación normal']])]),
  L_('u3c', 'Motores y contactores', 'Cómo mueve un PLC algo grande.', [
    say('El PLC no alimenta el motor', 'Un motor necesita mucha más corriente de la que da una salida. El PLC activa un <b>contactor</b>, y el contactor conecta el motor.', 'motor'),
    act('Arranca el motor', 'Activa la salida y mira cómo cierra el contactor.', 'motor', v => v, 'La salida mueve el contactor y el contactor alimenta el motor.'),
    order('Ordena el camino de la orden', ['Salida del PLC', 'Bobina del contactor', 'Contactos de potencia', 'Motor'], 'Cada paso maneja más corriente que el anterior.'),
    q('¿Qué hace el relé térmico de un motor?', ['Lo desconecta si consume demasiada corriente', 'Lo calienta en invierno', 'Aumenta su velocidad'], 'Protege al motor de sobrecargas, por ejemplo si se traba.'),
    q('¿Qué pasa si conectas un motor grande directo a la salida del PLC?', ['La salida se puede quemar', 'Gira más rápido', 'Nada distinto'], 'Una salida típica maneja desde medio amperio hasta unos dos amperios.')]),
  L_('u3d', 'Válvulas y cilindros', 'Mover cosas con aire comprimido.', [
    say('Fuerza con aire', 'Una <b>electroválvula</b> deja pasar aire cuando recibe la señal. El aire empuja el <b>cilindro</b>.', 'cilindro'),
    act('Empuja la caja', 'Activa la electroválvula.', 'cilindro', v => v, 'Al quitar la señal, este cilindro regresa por resorte.'),
    q('En este sistema, ¿qué conecta el PLC directamente?', ['La electroválvula', 'El cilindro', 'El compresor de aire'], 'El PLC maneja electricidad. La válvula la convierte en paso de aire.', ['cilindro', false]),
    q('¿Cómo sabe el PLC que el cilindro ya salió?', ['Con un sensor al final del recorrido', 'Lo adivina', 'Por el sonido'], 'Dar la orden no garantiza que se cumpla. Un sensor lo confirma.'),
    sort('¿Qué energía lo mueve?', ['Eléctrica', 'Aire'], [['Motor de una banda', 0], ['Cilindro neumático', 1], ['Bomba de agua', 0], ['Pinza neumática', 1]])]),
  L_('u3e', 'Actuadores que regulan', 'No solo encendido o apagado.', [
    say('Más, menos, justo lo necesario', 'Un <b>variador de frecuencia</b> cambia la velocidad del motor. Muévelo.', 'variador'),
    act('Pon el motor a 45 Hz', 'Ajusta la velocidad al 75 %.', 'variador', v => v >= 73 && v <= 77, 'El 75 % de 60 Hz son 45 Hz.'),
    sort('¿Qué tipo de salida necesita?', ['Digital', 'Analógica'], [['Encender una luz', 0], ['Abrir una válvula al 40 %', 1], ['Activar una sirena', 0], ['Variar la velocidad de un ventilador', 1]]),
    q('¿Qué ventaja da un variador en una bomba?', ['Entrega solo el caudal que se necesita', 'Elimina la electricidad', 'Detecta metales'], 'Bajar la velocidad ahorra energía y evita arranques bruscos.', ['variador', 40]),
    match('Une cada actuador con lo que hace', [['Motor', 'Gira'], ['Cilindro', 'Empuja en línea'], ['Resistencia', 'Calienta'], ['Electroválvula', 'Deja pasar un fluido']])]),
  REV('u3r')] },

{ name: 'Conectar todo', sub: 'Voltajes, cables y direcciones', c: '#b3246c', deco: [['circuito', true], ['pnp', 0], ['salidas', 1]], nodes: [
  L_('u4a', 'El circuito de 24 V', 'Por qué la corriente necesita un camino de ida y vuelta.', [
    say('Un camino cerrado', 'La corriente sale de +24 V, pasa por el botón, llega a la entrada y regresa a 0 V. Si el camino se corta, no hay señal.', 'circuito'),
    act('Cierra el circuito', 'Haz que la entrada lea 1.', 'circuito', v => v, 'Con el camino completo, la entrada detecta los 24 V.'),
    order('Sigue la corriente', ['+24 V de la fuente', 'Botón', 'Entrada del PLC', '0 V de la fuente'], 'Sin regreso a 0 V no hay circuito.'),
    q('¿Por qué se usan 24 V para las señales?', ['Son más seguros para las personas que 120 V', 'Es lo máximo que existe', 'Porque los motores grandes usan 24 V'], 'Bajo voltaje significa menos riesgo de descarga.'),
    q('Todos los sensores de un tablero leen 0 a la vez. ¿Qué sospechas?', ['La fuente de 24 V o el 0 V común', 'Todos los sensores se dañaron', 'Un botón presionado'], 'Si todo falla junto, busca lo que tienen en común.')]),
  L_('u4b', 'PNP y NPN', 'La pregunta clave al comprar un sensor.', [
    act('Dos formas de conectar', 'Compara los dos y termina en <b>NPN</b>.', 'pnp', v => v === 1, 'El PNP entrega +24 V a la entrada. El NPN la conecta a 0 V.'),
    q('Un sensor PNP detecta algo. ¿Qué le envía a la entrada?', ['+24 V', '0 V', '120 V'], 'P de positivo: el PNP entrega el positivo.', ['pnp', 0]),
    q('¿Qué pasa si el sensor no coincide con el tipo de entrada?', ['El PLC no lee la señal', 'Funciona al doble de velocidad', 'Se vuelve analógico'], 'La corriente no tendría un camino completo. Hay que revisar cómo está conectado el común de la entrada.'),
    match('Une cada pareja', [['PNP', 'Entrega positivo'], ['NPN', 'Conecta a 0 V'], ['Común', 'Punto compartido del módulo']])]),
  L_('u4c', 'Direcciones', 'Cada cable tiene un nombre dentro del programa.', [
    say('I para entrar, Q para salir', 'Cada borne tiene una dirección. <b>I0.0</b> es una entrada (<i>input</i>): byte 0, bit 0. <b>Q0.0</b> es una salida. <b>M0.0</b> es una memoria interna. En las prácticas las verás como %IX0.0.', 'circuito'),
    sort('¿Entrada o salida?', ['Entrada', 'Salida'], [['I0.3', 0], ['Q0.1', 1], ['I1.0', 0], ['Q1.5', 1]]),
    q('Un byte tiene 8 bits. ¿Qué dirección sigue a I0.7?', ['I1.0', 'I0.8', 'Q0.0'], 'Los bits van de 0 a 7. Después cambia el byte.'),
    q('¿Para qué sirve ponerle un nombre como “Botón_Arranque” a I0.0?', ['Para que el programa se entienda', 'Para que sea más rápido', 'Es obligatorio por seguridad'], 'A esos nombres se les llama etiquetas o <i>tags</i>.'),
    match('Une cada dirección', [['I0.0', 'Entrada'], ['Q0.0', 'Salida'], ['M0.0', 'Memoria']])]),
  L_('u4d', 'Relé o transistor', 'Dos tipos de salida y cuándo usar cada una.', [
    act('Compara las salidas', 'Mira las dos opciones y termina en <b>Transistor</b>.', 'salidas', v => v === 1, 'Relé para variedad de cargas. Transistor para velocidad.'),
    q('Necesitas miles de pulsos por segundo para un motor paso a paso. ¿Qué salida usas?', ['Transistor', 'Relé', 'Da igual'], 'Un relé mecánico es lento y se desgastaría muy pronto.'),
    q('Tienes una lámpara de 120 V en corriente alterna. ¿Qué salida sirve?', ['Relé', 'Transistor de 24 V DC', 'Ninguna puede'], 'La de relé acepta AC, siempre dentro de su corriente máxima.'),
    sort('¿A cuál describe?', ['Relé', 'Transistor'], [['Hace clic', 0], ['No se desgasta al conmutar', 1], ['Acepta AC o DC', 0], ['Muy rápida', 1]])]),
  REV('u4r')] },

{ name: 'Tu primer programa', sub: 'Lenguaje ladder, o de escalera', c: '#6a35d9', deco: [['selector', true], ['motor', true], ['plc', 1]], nodes: [
  L_('u5a', 'Leer un peldaño', 'El programa se parece a un circuito.', [
    lad('Energía de izquierda a derecha', 'Cada línea es un <b>peldaño</b>. Presiona el botón: si el contacto deja pasar, la bobina de la derecha enciende.', [rung([no('I0')], 'COIL', 'Q0')], [io('I0', 'Boton')], [io('Q0', 'Lampara')], m => m.out.Q0, 'El contacto se cerró y la energía llegó a la bobina.'),
    lad('El contacto con diagonal', 'Este contacto deja pasar cuando la entrada vale <b>0</b>. Apaga la lámpara.', [rung([nc('I0')], 'COIL', 'Q0')], [io('I0', 'Boton')], [io('Q0', 'Lampara')], m => m.mem.I0 && !m.out.Q0, 'Entrada en 1, contacto abierto, lámpara apagada.'),
    match('Une cada símbolo', [['─┤ ├─', 'Pasa con 1'], ['─┤/├─', 'Pasa con 0'], ['─( )─', 'Bobina de salida']]),
    q('Hay un botón en I0 y un contacto con diagonal. Nadie lo toca. ¿La salida está…?', ['Encendida', 'Apagada', 'Parpadeando'], 'La entrada vale 0 y el contacto con diagonal pasa con 0.'),
    q('¿En qué orden ejecuta el PLC los peldaños?', ['De arriba hacia abajo', 'Todos a la vez', 'Al azar'], 'Y lo repite en cada ciclo de scan.')]),
  LAB('l1', 'Práctica: enciende la lámpara', 'Corrige tu primer programa en el simulador.'),
  L_('u5b', 'Y, O, NO', 'Tres palabras que resuelven casi todo.', [
    lad('Y (AND): en serie', 'Uno detrás del otro. Se necesitan <b>los dos</b> para que pase la energía.', [rung([no('I0'), no('I1')], 'COIL', 'Q0')], [io('I0', 'Puerta', 'switch'), io('I1', 'Boton', 'switch')], [io('Q0', 'Prensa')], m => m.out.Q0, 'Puerta cerrada <b>y</b> botón: la prensa baja.'),
    lad('O (OR): en paralelo', 'Dos caminos. Basta con <b>uno</b>.', [rung([or('I0', 'I1')], 'COIL', 'Q0')], [io('I0', 'Timbre_1', 'switch'), io('I1', 'Timbre_2', 'switch')], [io('Q0', 'Campana')], m => m.out.Q0, 'Cualquiera de los dos timbres hace sonar la campana.'),
    q('La máquina arranca solo con la puerta cerrada y el botón presionado. ¿Cómo van los contactos?', ['En serie', 'En paralelo', 'Con dos bobinas'], '“Y” se escribe en serie.'),
    q('La luz del pasillo enciende con el sensor A o con el B. ¿Cómo van?', ['En paralelo', 'En serie', 'Con un contacto NC'], '“O” se escribe en paralelo.'),
    sort('¿Y u O?', ['En serie (Y)', 'En paralelo (O)'], [['Las dos manos en los botones', 0], ['Alarma por humo o por calor', 1], ['Nivel bajo y modo automático', 0], ['Llamar el ascensor de cualquier piso', 1]])]),
  LAB('l2', 'Práctica: Y, O y NO', 'Tres lámparas, tres reglas.'),
  L_('u5c', 'El enclavamiento', 'Cómo recuerda la máquina que la encendiste.', [
    lad('Sin memoria', 'Al soltar Arranque, el motor se detiene. Compruébalo.', [rung([no('I0')], 'COIL', 'Q0')], [io('I0', 'Arranque')], [io('Q0', 'Motor')], m => m.out.Q0, 'Nadie quiere sostener un botón todo el turno.'),
    lad('Con memoria', 'El contacto <b>Motor</b> en paralelo mantiene la energía. Toca Arranque una vez y suelta.', [rung([or('I0', 'Q0'), no('I1')], 'COIL', 'Q0')], [io('I0', 'Arranque'), io('I1', 'Parada', 'push', { nc: true })], [io('Q0', 'Motor')], m => m.out.Q0 && !m.ctl.I0, 'El motor se sostiene a sí mismo. Esto es el <b>enclavamiento</b>.'),
    q('¿Qué contacto mantiene encendido el motor?', ['El del propio motor, en paralelo con Arranque', 'Otro botón de arranque', 'El de Parada, en paralelo'], 'Cuando el motor enciende, su contacto crea un segundo camino.'),
    q('La Parada está cableada NC. ¿Qué contacto usas en el programa?', ['Normalmente abierto, sin diagonal', 'Con diagonal', 'Ninguno'], 'En reposo la entrada ya vale 1, así que el contacto sin diagonal deja pasar.'),
    q('Se va la luz y vuelve. ¿El motor arranca solo?', ['No, hay que presionar Arranque otra vez', 'Sí, siempre', 'Solo de noche'], 'El enclavamiento se pierde sin energía. Es una ventaja: nadie se lleva una sorpresa.')]),
  LAB('l3', 'Práctica: arranca y para', 'Construye el circuito más usado de la industria.'),
  REV('u5r')] },

{ name: 'Tiempo y memoria', sub: 'Esperar, recordar y contar', c: '#a8480a', deco: [['nivel', 60], ['foto', 50], ['sirena', true]], nodes: [
  L_('u6a', 'Temporizadores', 'Haz que la máquina espere.', [
    lad('TON: espera y enciende', 'Mantén el selector en 1. Cuando el tiempo llega a 3 s, la lámpara enciende.', [rung([no('I0')], 'TON', 'T1', 3000), rung([no('T1')], 'COIL', 'Q0')], [io('I0', 'Selector', 'switch')], [io('Q0', 'Lampara')], m => m.out.Q0, 'Si apagas antes de 3 s, el tiempo vuelve a cero.'),
    lad('TOF: apaga con retraso', 'Enciende y apaga el selector. La luz se queda 3 s más, como la de un pasillo.', [rung([no('I0')], 'TOF', 'T1', 3000), rung([no('T1')], 'COIL', 'Q0')], [io('I0', 'Selector', 'switch')], [io('Q0', 'Luz')], m => m.out.Q0 && !m.mem.I0, 'El TOF retrasa el apagado.'),
    match('Une cada nombre', [['TON', 'Retrasa el encendido'], ['TOF', 'Retrasa el apagado'], ['PT', 'Tiempo programado'], ['ET', 'Tiempo transcurrido']]),
    q('Un TON de 5 s recibe señal solo 3 s. ¿Qué pasa?', ['No enciende y vuelve a cero', 'Enciende a los 3 s', 'Enciende 2 s después'], 'El TON necesita la señal completa y sin cortes.'),
    q('El ventilador debe seguir 1 minuto tras apagar el horno. ¿Cuál usas?', ['TOF', 'TON', 'Un contador'], 'Quieres retrasar el apagado.')]),
  LAB('l4', 'Práctica: avisa antes de mover', 'Una luz de aviso de 3 segundos.'),
  L_('u6b', 'Set y Reset', 'Encender y apagar desde lugares distintos.', [
    lad('Guardar un bit', '<b>S</b> enciende y se queda. <b>R</b> apaga. Enciende la bomba y suelta.', [rung([no('I0')], 'S', 'Q0'), rung([no('I1')], 'R', 'Q0')], [io('I0', 'Encender'), io('I1', 'Apagar')], [io('Q0', 'Bomba')], m => m.out.Q0 && !m.ctl.I0, 'La bomba quedó encendida sin contacto de enclavamiento.'),
    q('Set y Reset llegan a la vez. El Reset está en el último peldaño. ¿Quién gana?', ['Reset', 'Set', 'Ninguno'], 'Se ejecuta de arriba abajo, así que manda lo último que se escribe.'),
    say('Dos límites, no uno', 'Si la bomba usa un solo sensor, prende y apaga sin parar. Con dos niveles, uno para arrancar y otro para parar, trabaja tranquila. Se llama <b>histéresis</b>.', 'nivel'),
    q('¿Cuándo debe apagarse la bomba que llena el tanque?', ['Al llegar al nivel alto', 'Al pasar el nivel bajo', 'Cada segundo'], 'Arranca en el nivel bajo y llena de una vez hasta el alto.')]),
  LAB('l5', 'Práctica: llena el tanque', 'Controla una bomba con dos niveles.'),
  L_('u6c', 'Contadores', 'Cuenta cajas, botellas o ciclos.', [
    lad('CTU: cuenta hacia arriba', 'Presiona Pieza tres veces. Mira cómo sube CV.', [rung([no('I0')], 'CTU', 'C1', 3), rung([no('C1')], 'COIL', 'Q0'), rung([no('I1')], 'R', 'C1')], [io('I0', 'Pieza'), io('I1', 'Reinicio')], [io('Q0', 'Lote_Listo')], m => m.out.Q0, 'Al llegar al valor programado, el contacto C1 se cierra.'),
    q('Dejas presionado el botón 10 segundos. ¿Cuánto cuenta?', ['Uno', 'Diez', 'Uno por cada ciclo de scan'], 'Cuenta el cambio de 0 a 1, llamado <b>flanco de subida</b>.'),
    order('Ordena el conteo de una caja', ['La caja llega al sensor', 'La entrada pasa de 0 a 1', 'El contador suma 1', 'La caja se va y la entrada vuelve a 0'], 'Para contar otra vez, la señal debe volver antes a 0.'),
    q('¿Qué pasa si nunca reinicias el contador?', ['Su contacto se queda cerrado', 'Empieza solo desde cero', 'Resta'], 'Para otro lote, hay que darle un Reset.')]),
  LAB('l6', 'Práctica: cuenta cinco cajas', 'Detén la banda en el momento justo.'),
  REV('u6r')] },

{ name: 'Secuencias', sub: 'Procesos con varios pasos', c: '#167a48', deco: [['motor', true], ['scan', 2], ['cilindro', true]], nodes: [
  L_('u7a', 'Pensar en estados', 'Divide un proceso grande en pasos pequeños.', [
    say('Un paso a la vez', 'Una lavadora llena, lava, enjuaga y centrifuga. Cada paso es un <b>estado</b>. Una <b>transición</b> es la condición para pasar al siguiente.', 'scan'),
    order('Ordena los estados de una lavadora', ['Llenar', 'Lavar', 'Enjuagar', 'Centrifugar'], 'Solo un estado está activo a la vez.'),
    sort('¿Estado o transición?', ['Estado', 'Transición'], [['Llenando el tanque', 0], ['Se alcanzó el nivel alto', 1], ['Mezclando', 0], ['Pasaron 30 segundos', 1]]),
    q('¿Por qué conviene un solo estado activo?', ['Evita órdenes contradictorias', 'Gasta menos cable', 'Lo exige el botón'], 'Y al fallar, sabes exactamente en qué paso se detuvo.'),
    q('El lenguaje IEC pensado para secuencias se llama…', ['SFC (diagrama de funciones secuenciales)', 'HTML', 'PNP'], 'Dibuja estados y transiciones. En Siemens se llama GRAPH.')]),
  LAB('l7', 'Práctica: el semáforo', 'Encadena tres temporizadores.'),
  REV('u7r')] },

{ name: 'Nivel avanzado', sub: 'Lo que usa un profesional', c: '#27305a', deco: [['escala', 12], ['hmi', 1], ['paro', false]], nodes: [
  L_('u8a', 'Escalar una señal', 'Convierte miliamperios en grados.', [
    say('Una línea recta', 'El PLC recibe corriente, pero tú quieres grados. Escalar es pasar de una regla a otra.', 'escala'),
    act('Encuentra 75 °C', 'Mueve la corriente hasta leer 75 °C.', 'escala', v => v === 16, '16 mA: tres cuartos del camino entre 4 y 20.'),
    q('¿Cuál es la fórmula para 4–20 mA y 0–100 °C?', ['(mA − 4) ÷ 16 × 100', 'mA × 100', '(mA + 4) ÷ 20'], 'Restas el inicio, divides entre el rango y multiplicas por la nueva escala.'),
    q('Un sensor de 0 a 10 bar envía 8 mA. ¿Cuánta presión hay?', ['2,5 bar', '4 bar', '8 bar'], '(8 − 4) ÷ 16 = 0,25. El 25 % de 10 bar es 2,5.'),
    q('En un Siemens S7-1200, 4–20 mA se lee como 0 a 27648. ¿Qué número esperas a 12 mA?', ['13824', '27648', '12'], 'Es la mitad del rango, o sea la mitad de 27648.')]),
  L_('u8b', 'Control PID', 'Llegar a la meta sin pasarse.', [
    { t: 'pid', free: 1, h: 'Corregir según el error', p: 'El horno debe llegar a 60 °C. <b>P</b> reacciona al error de ahora. <b>I</b> suma el error pasado. Mueve los dos y mira la curva.' },
    { t: 'pid', h: 'Ajusta el horno', p: 'Llega a 60 °C y quédate ahí, sin pasar de 64 °C.', ok: 'Llega a la meta, no se pasa y se estabiliza.' },
    q('Solo con P, el horno se queda en 52 °C. ¿Qué le falta?', ['Acción integral (I)', 'Un botón', 'Menos temperatura'], 'La integral acumula el error que queda hasta eliminarlo.'),
    q('La temperatura sube y baja sin parar. ¿Qué pruebas primero?', ['Bajar la ganancia', 'Subirla al máximo', 'Quitar el sensor'], 'Demasiada ganancia hace que el control se pase una y otra vez.'),
    match('Une cada letra', [['P', 'Error de ahora'], ['I', 'Error acumulado'], ['D', 'Rapidez del cambio']])]),
  L_('u8c', 'Texto estructurado', 'Programar con palabras.', [
    { t: 'code', h: 'El mismo motor, escrito', p: 'Este es tu enclavamiento en <b>texto estructurado</b> (ST). Significa: motor es (arranque o motor) y parada.', code: 'Motor := (Arranque OR Motor) AND Parada;' },
    match('Une ladder con ST', [['En serie', 'AND'], ['En paralelo', 'OR'], ['Contacto con diagonal', 'NOT'], ['Bobina', ':=']]),
    q('¿Qué hace: IF Temp > 80.0 THEN Alarma := TRUE; END_IF; ?', ['Enciende la alarma al pasar de 80', 'Apaga la alarma a los 80', 'Mide la temperatura'], 'Y como nadie la pone en FALSE, se queda encendida.'),
    q('¿Cuándo conviene ST en vez de ladder?', ['Para fórmulas y cálculos', 'Para un solo botón y una luz', 'Nunca'], 'Ladder se lee rápido en lógica simple. ST brilla en matemáticas.')]),
  L_('u8d', 'Redes y pantallas', 'El PLC no trabaja solo.', [
    act('Una planta conectada', 'Toca cada equipo y termina en <b>Supervisión</b>.', 'hmi', v => v === 3, 'Todos comparten datos por la red industrial.'),
    match('Une cada sigla', [['HMI', 'Pantalla del operador'], ['SCADA', 'Supervisa la planta'], ['VFD', 'Variador de velocidad'], ['Modbus', 'Protocolo de comunicación']]),
    q('¿Cuál es un protocolo industrial?', ['PROFINET', 'PNP', 'TON'], 'Otros comunes son EtherNet/IP, Modbus TCP y OPC UA.'),
    q('¿Por qué no se conecta un PLC directo a internet?', ['Cualquiera podría intentar controlar la máquina', 'Se gasta la batería', 'Porque no tiene pantalla'], 'Se protege con redes separadas, cortafuegos y accesos controlados.')]),
  L_('u8e', 'Seguridad de máquinas', 'Lo primero es la gente.', [
    act('El paro de emergencia', 'Golpea el paro y mira los dos canales.', 'paro', v => v, 'Dos canales: si uno falla, el otro todavía detiene la máquina.'),
    q('¿Un PLC común puede encargarse solo del paro de emergencia?', ['No, hace falta un relé o PLC de seguridad', 'Sí, siempre', 'Solo si es nuevo'], 'Una falla del PLC común podría dejar la máquina en marcha.'),
    q('Al rearmar el paro, la máquina debe…', ['Esperar una nueva orden de arranque', 'Arrancar sola', 'Ir más rápido'], 'Rearmar solo permite volver a arrancar.', ['paro', false]),
    order('Antes de meter las manos a una máquina', ['Detenerla', 'Cortar la energía', 'Poner candado y etiqueta', 'Comprobar que no hay energía'], 'Se conoce como bloqueo y etiquetado, o LOTO.')]),
  REV('u8r', 'Prueba final')] }
];
if (typeof module !== 'undefined') module.exports = { UNITS };
