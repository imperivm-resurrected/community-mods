# Qué cambiaron los ports, por mod

[English](../PORT-CHANGES.md) · **Español**

Para jugadores y para los autores originales: en qué se convirtió cada uno de los 13 mods grandes en Imperivm Resurrected. Cuatro listas por mod: lo que **inventamos** (nada de eso está en el original), lo que **cambiamos** (es del autor, con otra forma), los **fallos del original** que arreglamos y lo que **dejamos fuera**. Cada línea dice por qué. Se comprobó contra las herramientas de construcción y el `extras/<id>/NOTES.md` de cada pack (citado como *NOTES*), no de memoria. Nada de lo de abajo se probó en el juego salvo que la línea lo diga: lo prueba el mantenedor, nosotros no podemos.

El crédito sigue siendo de los autores: el `mod.json` de cada pack los lista y cada pack lleva `credits/<idioma>.txt` con las líneas de créditos propias del mod, literales (los créditos del juego que las rodean en los ficheros antiguos no se copian).

## Lo que hace todo port (para no repetirlo abajo)

- **Cambiado: las civilizaciones del juego no se editan nunca.** Lo que un mod cambió en Galos, Roma, Cartago... es una civilización propia junto a la del juego, con la etiqueta `<civ> (<mod>)` (el lobby corta un nombre a 22 caracteres), así el mod funciona solo y con cualquier otro. Por qué: AGENTS.md, *Civilizations are independent*.
- **Cambiado: las ramas de Roma y de Cartago son civilizaciones.** Donde el mod antiguo dejaba investigar en el ayuntamiento Roma "Republicana", "Imperial" o "Púnica", el port tiene una civilización por rama, que se elige en el lobby; los scripts y órdenes de elección no se llevan (truco del motor antiguo).
- **Cambiado: los ficheros enteros en rutas del juego pasan a ser parches o van a la capa de reglas opcional del pack** (`rulesets/<id>/`, que el anfitrión activa y que dice que cambia el juego para todos). Por qué: un mod no puede sustituir los ficheros del juego para todos los jugadores.
- **Cambiado: los nombres que chocan reciben un nombre propio** (`(cgwar)`, `_w23`, `<unidad>_leg`...). Por qué: dos mods pueden usar los mismos ids y ficheros.
- **Cambiado: ningún ruleset choca con la raíz de otro pack** (2026-12-29). Con un ruleset en uso la pantalla de Contenido compara la raíz y el ruleset de ese pack con las raíces de los demás, y la primera prueba del ruleset del Community Mod decía "Community Mod 12 y Greek Civilization Mod 4.2 cambian los mismos archivos de jugabilidad: usa solo uno". Cuatro pares compartían una ruta con otros bytes: los scripts de objetos y de fatiga del Stonehenge del 4.2 (ahora en su ruleset, el único sitio que los nombra), los hechizos del Stonehenge del MCI contra la raíz de AsvrMod VII (`STONEHENGE_*_asv.VS`), las imágenes de mapa aleatorio de Caesar contra la raíz del Community Mod (`RANDOMMAP/MEDITERRANEAN/010_cm.BMP`...) y el caballo salvaje del CGWAR contra la raíz de Caesar (`UNITS/WILDHORSE_cae`). `tools/check-compat.js` prueba ahora cada ruleset de los 13 packs contra las raíces de los demás y coincide con el código del propio motor en todos. Lo que queda: la paleta de unidades del editor (`uniticons.ini`, 128 claves: gana el último icono en la lista del editor de mapas, ninguna civilización cambia) y los `valores compartidos` que la pantalla cuenta por esas paletas.
- **Cambiado: el aspecto dentro de la partida va dentro del ruleset** (2026-12-30). `UI/MENU/` no es solo de los menús: tiene el marco y los botones de los diálogos que abre una partida (`menures/frame.bmp`), y el motor acepta archivos enteros en esa ruta en la raíz de un paquete como "skin de menú", así que un mod solo activado cambiaba el juego de todos. Ocho packs llevaban esas imágenes en su raíz (AsvrMod VII 18, Caesar Mod 25, el Greek Civilization Mod 4.2 y los Greek Mod 1.8, 2.3, 2.5.3, 2.6.1 24 cada uno, Imperivm Legacy 1): las que el juego tiene con otros bytes viven ahora en `rulesets/<id>/UI/MENU/` (`tools/lib/skin-to-ruleset.js`, último paso de cada build) y se ven con el ruleset del mod. Se quedan en la raíz: las imágenes con nombres que el juego no tiene (solo las nombran los INI del propio mod) y la cáscara del menú principal (`mainmenu*.ini`, `menuback*.ini`, `menubackground`, `logo`, `menu_16_9`), que el motor ignora esté donde esté. Los parches de INI de los menús no cambian (el motor aplica siempre los de `data/interface/`). **No probado en el juego.**
- **Cambiado: la etiqueta va antes de la fecha en el nombre de una aventura o conquista** (2026-12-30). La lista de Grandes Batallas corta un título en su último ` - ` cuando le sigue una cola corta con un número y la muestra como año, así que `El sitio de Alesia - 52 a.C. (CGWAR)` se veía como `El sitio de Alesia` y se perdía la etiqueta (la del Caesar Mod también). Ahora es `El sitio de Alesia (CGWAR) - 52 a.C.` en todos los packs que etiquetan un mapa (`tools/lib/map-label.js`). **No probado en el juego.**
- **Cambiado: una orden que el clon del SDK renombró conserva su método** (2026-12-29). Se vio leyendo `vxlog.log`: ` Cmd Not resolved to method`. Demostrado por descompilación: una orden sin `method` toma su nombre como método, y `heal Cgwarimperial` es un método que ninguna clase tiene, así que la orden no hacía nada. Todos los packs reconstruidos (`tools/lib/order-methods.js`).
- **Inventado: páginas de ayuda** (F1) con las unidades, edificios y objetos de cada civilización, escritas con los datos del propio port terminado (`tools/lib/mod-help.js`). Los mods que ya tenían ayuda o consejos propios los conservan como páginas de ese grupo.
- **Inventado: un tema** para las pantallas del propio motor (`themes/<id>/`, opcional, lo elige el jugador), con el arte del mod.
- **Inventado: `ai: true`** en cada civilización y el conjunto de la sala con el nombre del mod y su versión.
- **Fuera de todo port: ejecutables y DLL** (un mod solo lleva datos; cada NOTES dice qué hacía el `.exe`), `Thumbs.db`, `desktop.ini`, `.bak`, las herramientas auxiliares del autor. Todo otro fichero que queda fuera tiene un motivo de una lista cerrada en `audit.json` (`junk`, `language`, `old-engine-trick`, `duplicate-of-shipped`, `author-tool`, `unreferenced` con prueba); `node tools/audit-completeness.js <id> --strict` falla con cualquier otro.

## CGWAR - Greek civilization Mod 6 (Camarada, Gurkhan, Razor, WARRIOR4444)

- **Cambiado (2026-12-29)**: el ajuste de economía del mod para toda IA (`AIV_SquanderGoldAmount`, `AIV_SquanderFoolAmount`, `AIV_ExcessGold`) está en el parche `AI.INI` del ruleset, no en el de la raíz: cambia claves que el juego tiene, que el motor se salta salvo con el ruleset del propio pack en uso, y en la raíz solo se veía como "valores compartidos" con el ruleset de cualquier otro pack.

- **Cambiado**: Grecia (estaba en el hueco de la Roma Imperial, clases `M*`) es una civilización propia; Roma Imperial y Roma Republicana son dos más (`Cgw*`, `Cgr*`). Las ocho Grandes Batallas / Grandes Desafíos que el mod editó van junto a los del juego como `<nombre> (CGWAR)`, con las ciudades romanas como las civilizaciones de la rama (la marca `EnvWriteString(.., "Imperial Administration", ..)` queda en blanco). Su conquista es `mediterranean (cgwar)`; el escudo griego de la pantalla de conquista y los cambios del menú principal son parches contra los INI de 1.40 (*NOTES*, 2026-12-29).
- **Arreglado** (del original): nada registrado en NOTES.
- **Inventado**: nada más allá de la lista común.
- **Fuera**: las disposiciones de menú de 1.40 (son del juego, no del mod), la elección de rama de Roma (`Technology_of_Rome_Buildings.vs`), la copia 1.40 del pack de ciudades (las ciudades griegas van como parche; los otros 11 bloques que difieren son el pack 1.40, idénticos byte a byte a los de Caesar y del 4.2).

## Greek Mod 1.8 (Rattlesmake)

- **Cambiado**: Grecia y las otras siete civilizaciones del juego como el mod las cambió, cada una propia (`greek18`, `rome18`, `empire18`, `punic18`, `gaul18`...). Las tres ramas de Roma son tres civilizaciones. Nueve cambios de INI de menú son parches contra los INI de 1.40.
- **Arreglado**: los héroes de editor sin montar del mod (`HeroRVelit`...) tenían la raza de Roma Imperial por error; reciben la de su civilización (*NOTES*, `greek-1-8-civs`). La IA pedía `RGladiator Shows2` donde la arena de la rama púnica lo omitía; se mapea (*NOTES*).
- **Fuera**: la elección en el ayuntamiento, el launcher, `gbr.exe`, RetroSpy (AGPL, ejecutables), `@ FIND WORD.PY`.

## Greek Civilization Mod 4.2 (Gabbo)

- **Cambiado**: once civilizaciones (Grecia, Galos, Britania, Iberia, Egipto, Germania, Roma x3, Cartago x2), las versiones del mod de los scripts del juego como copias, su conquista renombrada. Ludus Martis es la versión del Community Mod del mapa (la adaptación del paquete vuelve al menú de golpe: coloca clases que nadie tiene).
- **Cambiado (por el port)**: el sacerdote griego había perdido sus dos métodos `revitalize` en el port (los scripts de HD leen una habilidad que solo declaraba el gancho del motor antiguo); han vuelto (*NOTES*, *Pending items done*). Los ids antiguos de HD que el mod corrigió (`TValkyria`...) conservan el antiguo como `altid` para que los mapas sigan funcionando.
- **Cambiado (2026-12-29)**: los scripts de objetos (`Belt of snakes`, `Feather amulet`) y los de fatiga del Stonehenge están en la capa del ruleset, no en la raíz: solo los nombran los objetos y la clase Stonehenge de la capa, y el ruleset del Community Mod tiene las mismas rutas con otros bytes. `MaxMyrmidonsValue` (una clave de `CONST.INI` que el juego no tiene, 30 aquí, 50 en la 1.8 y las 2.x) es `G42MaxMyrmidonsValue`: el primer pack en el orden daba su número a los demás.
- **Arreglado** (del original): `BHorseman` en `iberian_village_trainIScout.vs` nombra una clase que no existe (error de escritura del mod); se deja como está y consta en NOTES.
- **Fuera**: la bifurcación del motor del paquete, sus civilizaciones variantes con `replacesBase`, el botón Extra, `hidden.txt`, `update.xml`, los scripts de victoria `.vx`; tácticas romanas: el `GetTacticScript` del propio mod no da ninguna a las tres ramas, no hay nada que conectar. La carpeta de IA `_TEUTON` que el primer port descartó va en la capa: la inicia el script de Stonehenge (corregido el 2026-12-29).

## Mediterranevm alpha (GreekModTeam)

- **Cambiado**: las ocho civilizaciones del juego como clones con las estadísticas, el arte y las voces del mod (carpetas `<unidad>_med`).
- **Arreglado**: `TAVERN_TRAINPEASANT.VS` nunca compiló en HD (`Place` toma un punto y el script daba una cadena): los aldeanos aparecen ahora en la salida de la taberna hacia el ayuntamiento. Es una SUPOSICIÓN de lo que quería el autor; no probado (*NOTES*, 2026-12-28).
- **Fuera**: voces de unidades que nada reproduce, los `.txt` del autor y los `.sfk` de Sound Forge junto a las voces, un script guardado en la carpeta equivocada (su gemelo va incluido).

## Greek Mod 2.3, 2.5.3 y 2.6.1 (Axaros, Taiga, Nicoghiro31 y el GreekModTeam)

- **Cambiado**: cada versión son diez civilizaciones propias (`w*`, `w5*`, `w6*`). Las **tácticas de todas las civilizaciones** están conectadas ahora (2026-12-29): los mods daban a cada civilización sus propias probabilidades y, en la 2.6.1, scripts de táctica nuevos para Britania, Egipto, Grecia y las tres Romas; los primeros ports solo conectaron las de Grecia. Los scripts de puestos avanzados, arenas y cuarteles del mod son copias con el nombre de la versión.
- **Arreglado** (2.6.1, 2026-12-29): `GRW26_TS_GermanyTactic.vs` y `GRW26_TS_GermanyTactic2.vs` no compilaban ("Constant expected after barrack=", el log de la sesión del mantenedor; la propia cabecera del mod dice "con errori Constant expected"): el compilador del juego solo admite un literal tras el `=` de una declaración (`ParseVariableDeclaration`, `00690e90`), y los dos scripts tenían 12 `Tipo nombre = expresión;`. Se parten en declaración y asignación (`tools/lib/script-checks.js`, lo corre `tools/lib/greek-ai.js`); el build se detiene ante cualquier otra. Alemania no tenía táctica desde que se conectaron las tácticas (PR #106). No probado en el juego.
- **Arreglado**: el cuartel de la ciudad griega tenía una sola salida al final de un pasillo sin salida: las tropas se atascaban en sus escalones en una de las dos disposiciones de ciudad; el punto se movió una celda (*NOTES* 2.3, probado en el juego por el mantenedor). `BHorseman` en `iberian_village_trainIScout.vs` de la 2.x nombra una clase inexistente (error del mod): se deja y consta.
- **Fuera**: la elección en el ayuntamiento romano, el launcher y las DLL, `@ FIND WORD.PY`, un fichero de órdenes guardado en la carpeta de clases.

## MCI - Mod Comunidad Imperivm 9.0 (Comunidad Imperivm, JVLIVS CAESAR, zeloslaw, El Jüsticiero Misteryoso, Camarada y otros)

- **Cambiado**: ocho clones de las civilizaciones del juego con el equilibrio del mod. Los modos de juego 6, 9, 10 y las bonificaciones 004, 005 (de El Jüsticiero Misteryoso, firmados en los ficheros) están en la capa de reglas con números y nombres propios, sin modificar, y se le acredita. Su ayuda y sus consejos son páginas de su grupo de Ayuda; los tres vídeos van en la capa.
- **Cambiado**: una clase admite como máximo 8 comportamientos en el motor: donde el mod daba más, se descartan los últimos y se listan (*NOTES*).
- **Arreglado** (del original): nada. Los ficheros que el propio mod nunca incluyó (el icono de `BHero3C`, tres voces de barco) no se inventan.
- **Fuera**: `ITEMICONS.INI` (lista del editor; nada la lee); las imágenes de ayuda que el propio mod nunca incluyó se quitan de la página.

## AsvrMod VII (Asur y Camarada)

- **Cambiado**: ocho clones. Los modos 6, 9, 10 y las bonificaciones 004, 005 (El Jüsticiero Misteryoso, "No plagiar" en los ficheros) van sin modificar con nombres propios en la capa, con su crédito. El aspecto del menú se mantiene; nueve INI de menú son parches contra 1.40.
- **Cambiado (2026-12-29)**: los hechizos del Stonehenge que el ruleset del MCI también trae (`ESTERTOR`, `LOCURA`, `SUICIDIO`, `TORMENTA`, con sus `_DISPATCH` y `_VERIFY`) tienen nombre propio en la raíz (`STONEHENGE_ESTERTOR_asv.VS`...); la clase y las órdenes del ruleset los siguen.
- **Arreglado**: el `UNIT_ON_KILL.VS` del mod tenía dos `}` que no cierran nada (el motor lo rechazaba); la mina de hierro tenía 10 estados donde el motor admite 8 (los dos últimos, copias, se cortan); `outpost_idle` leía `gold_sales`, que la declaración del mod había quitado (se declara de nuevo). Todo de *NOTES*, visto en el juego el 2026-10-31.
- **Fuera**: la clase `Punto` del punto de reunión (nombra una entidad que nadie incluye), un cursor que nada nombra, el fichero de notas del autor.

## Community Mod 12 (Ferónidas)

- **Cambiado (2026-12-29)**: las ocho imágenes de mapa aleatorio de su grupo Mediterranean (`RANDOMMAP/MEDITERRANEAN/010.BMP`...) son `010_cm.BMP`...: el ruleset de Caesar tiene otras imágenes con los mismos nombres. El motor elige de la carpeta, así que ninguna referencia cambia.

- **Cambiado**: ocho clones; sus artículos del lobby y la ayuda de las civilizaciones comparten un fichero de ayuda; sus consejos en italiano y español son una página de su grupo de Ayuda; cinco INI de menú son parches contra 1.40.
- **Arreglado**: nada registrado en NOTES.
- **Fuera**: `GHero7a` (su nombre de fichero tiene un espacio antes de la extensión, así que el juego nunca lo leyó, y nada lo nombra), tres scripts de comportamiento que nada nombra, las notas `_GUIDE.INI` del autor. Sin fichero de créditos: el original no tiene propios.

## Caesar Mod 1.2.0 (Paolo Lamberto)

- **Cambiado (2026-12-29)**: la carpeta de arte de su caballo salvaje es `UNITS/WILDHORSE_cae` (el ruleset del CGWAR tiene otro `Units/WildHorse/WildHorse.ent.xml`); la clase del clon y la clase neutral de la capa la siguen.

- **Cambiado**: Grecia y los ocho clones; las tres ramas de Roma como civilizaciones; sus dos conquistas renombradas (el territorio de Grecia juega como Grecia, requiere el motor #45). Su intro y su splash van en la capa. Créditos en los tres idiomas.
- **Arreglado**: cinco bloques de IA usaban `aiPlayer`/`idPlayer`, que los scripts de HD no tienen (visto en el juego, *NOTES*); las unidades griegas del cuartel, el templo y el gimnasio se quedaban donde aparecían (arreglado el 2026-11-05).
- **Fuera**: el checo (el juego no tiene checo), las herramientas de conversión y los registros de cambios del autor, los scripts de elección en el ayuntamiento.

## Imperivm Legacy 2.4.1 (Nicoghiro31)

- **Cambiado**: ocho clones. Las aventuras propias del mod (`Basic Tutorial`, `Naval Tutorial`, su Tutorial, `[LM]Map_1..6`) van como `<nombre> (Legacy)` con sus clases como las de los clones; sus voces son carpetas `<unidad>_leg` con entidades propias; sus consejos son una página de su grupo de Ayuda; las imágenes de las aventuras del propio juego van en la capa.
- **Arreglado**: cinco clases tenían elementos tras `</class>`, que HD rechaza (cortados); se quita un comportamiento que nombra un script que el mod nunca incluyó (*NOTES*).
- **Fuera**: `SPLASH.INI` (idéntico al del juego), las cadenas fuente de los traductores y `update.xml`; 15 carpetas de voces que ninguna unidad reproduce.

## Mediterranevm 3.6 (MediterranevmTeam)

- **Cambiado**: ocho clones con el aspecto de menú del mod; la ruta `Buildings/RThermae/` se pone en la carpeta que el mod incluye (su propio error de escritura).
- **Arreglado**: el icono de Sacred Healing del mod no está en ninguno de sus archivos: se deja como está, permitido en la comprobación (*NOTES*, *Fixes*).
- **Fuera**: su pack de asentamientos de mapas aleatorios (el pack 1.40: nada de él es del mod) y el `temp000` en blanco del editor, el `Settings.ini` de la instalación antigua, voces que nada reproduce.
