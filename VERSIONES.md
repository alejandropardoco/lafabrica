# Versiones

## v3.20.3 — 2026-12-28
- Una pestaña abierta con la versión anterior ya no sigue mostrando los diseños viejos: en Inicio y Piezas se recarga sola; en las demás pantallas sale el aviso «La fábrica se actualizó» con el botón Actualizar, para no perder lo que se esté escribiendo.
- `VWEB` en `index.html` tiene que ser igual a `APP_VERSION` en cada versión.

## v3.20.2 — 2026-12-28
- Versus de Cultura Octano, portada y cierre (`enfrentados`): los dos vehículos salen más grandes y completos, sin nada encima. Los nombres van en una franja lisa abajo, con el VS en el centro.
- Texto claro sobre un fondo con textura (pared naranja, asfalto, papel rasgado): se oscurece liso detrás del texto, para que se lea limpio.
- Es solo dibujo (`laminas.js`): las piezas ya hechas se ven así al abrirlas. Para cambiar una ya exportada hay que aprobarla otra vez.

## v3.20.1 — 2026-12-28
- Correcciones de Alejandro: en SoyMotero, **Virales es solo reel** y **El experto es solo historias**. Salen «Marco amarillo» (carrusel) y «Consejo con tres claves» (imagen).
- Marcas › pilar › General: «Formatos que hace este pilar». Crear e Ideas ofrecen solo los marcados, y el servidor también lo respeta. Se guarda en `pilares[].usa`; vacío = todos.
- La imagen de Vs. ahora es «Vota con tu reacción»: ❤️ para la moto de arriba y 👍 para la de abajo. El mensaje de WhatsApp y el copy de Facebook dicen cómo votar.
- Las reacciones son de Noto Emoji (licencia Apache 2.0). La copia del perfil anterior está en `ajustes.respaldo_kit_sm_v3200`.

## v3.20.0 — 2026-12-28
- **Banner web** (menú, desde nivel editor): se suben de 2 a 6 fotos y salen varias composiciones armadas con ellas, sin textos ni logos. Diseños: una al frente, todas en un set, fundidas, mitades, cortes, una grande y paneles. Color parejo entre fotos, tres tamaños (1500×1000, 1600×900 y 1920×640) y descarga en JPG o WebP. Está en `banners.js`.
- «Una al frente» y «Todas en un set» necesitan las motos sin fondo: las recorta el obrero v3.15 (tabla `recortes`, se borra al día siguiente). Con el obrero apagado se usan los demás diseños.
- Para encuadrar, el navegador busca la moto en cada foto con `ia/` (onnxruntime-web 1.20.1, licencia MIT, y u2netp, Apache-2.0). Las fotos solo salen del computador si se pide quitar el fondo.
- SoyMotero, tres diseños nuevos: «Dos motos y una pregunta» (imagen, Vs.), «Consejo con tres claves» (imagen, El experto) y «Marco amarillo» (carrusel, Virales). Los agrega `perfiles_sm_v320()` una sola vez, sin tocar lo que ya había.

## v3.19.1 — 2026-12-27
- Crear, ordenado por pilar: cada pilar muestra solo los formatos, historias, imágenes y reels que le sirven, y abre con el más propio. En SoyMotero, por ejemplo, la historia de duelo queda en Vs., y la imagen para Facebook y WhatsApp ya no sale en Vs. ni en El experto.
- Marcas › pilar › Historia (y la imagen, en los diseños de la marca): «Sale en» deja escoger en qué pilares aparece cada diseño. Se guarda en `plantillas.pilares`; el primero de la lista es su pilar principal. Vacío = en todos.
- Los reels ofrecen solo los montajes marcados en el pilar, y «Cómo se hace» solo lo que esos montajes permiten.
- SoyMotero ya no ofrece el reel «Narrado»: tenía la estética de Cultura Octano. Si no se escoge montaje se usa «Frase fija».
- «Una idea por lámina» solo sale en los pilares que no tienen diseño propio.
- En las marcas que aún no tienen montajes propios, un aviso dice que las muestras son de Cultura Octano.
- La copia del perfil anterior de SoyMotero está en `ajustes.respaldo_kit_sm_v3191`.

## v3.19.0 — 2026-12-27
- Crear, más simple: una sola casilla para el tema o el link, el botón de crear siempre a la vista y lo opcional plegado.
- Reels: recuadro «Subir videos o fotos» y casilla para pegar el link, antes del montaje. Las entrevistas empiezan por «Subir clips». Los archivos llegan sin comprimir, por pedazos, y siguen si se cae la señal.
- Editor: los deslizadores se cambiaron por botones − y + (se dejan oprimidos o se escribe el número). Se frenan cuando el texto ya no cabe. Los ajustes van en pestañas, y al tocar la lámina se abre lo que se tocó. Los controles que no cambian nada en esa lámina no salen.
- SoyMotero: el círculo y las flechas son siempre los logos 2027 que cargó Alejandro (`semillas/soymotero/logos27`). Nunca se dibujan.
- Los clips de un link pueden durar hasta 30 segundos (antes 4). El narrado sigue en 4.
- Funciona mejor con el obrero v3.14.

## v3.18.0 — 2026-12-27
- Crear, en todas las marcas: el pilar y el formato son listas desplegables y salen paso a paso (pilar, formato y luego los datos).
- El diseño también se escoge en una lista, y debajo se ve el ejemplo con todas sus láminas, no solo la portada.

## v3.17.0 — 2026-12-27
- SoyMotero, tres formatos nuevos aprobados por Alejandro:
  - **Imagen para Facebook y WhatsApp**: se pega el link de la nota y sale la imagen con título medio clickbait, el copy de Facebook con el link y el mensaje de WhatsApp. Botón «Mandar a WhatsApp»: en el celular abre el menú de compartir; en el computador abre WhatsApp con el texto y deja la imagen copiada para pegarla.
  - **Nueve historias con stickers de Instagram**. La imagen final sale con el espacio libre para el sticker, y la fábrica da los textos para copiarlos.
  - **Carrusel de horarios MotoGP, Moto2 y Moto3** en el pilar Competición: el horario sale del calendario oficial y se pasa solo a hora Colombia.
- Los diseños están en `laminas.js` (tipos `m_post`, `m_invita`, `m_horario` y `h_…`); las pantallas propias, en `sueltas.js`. `plantillas.pieza` y `piezas.pieza` valen carrusel, post o historia. Los demás formatos no cambian.
- La letra de SoyMotero es de pago y no va en el repositorio: la sube el obrero (`obrero_car_letra`) y solo la recibe quien entró al panel (`car_letra`).
- Necesita el obrero v3.13; uno anterior no recibe estas piezas.

## v3.16.0 — 2026-12-27
- Cultura Octano: los seis reels que arma la fábrica (Narrado, Una frase, Frases que se suman, Titular fijo, Versus y Explicado) salen con su portada, además del video y el copy. Diseño aprobado por Alejandro.
- El título, la etiqueta y la imagen de la portada se pueden cambiar antes de aprobar (`portada.js`). En las frases, si se deja vacío, lleva la misma frase del reel.
- Los reels hechos antes no tienen portada: les sale al volverlos a armar. Necesita el obrero v3.12.

## v3.15.0 — 2026-12-27
- SoyMotero: sus seis reels aprobados por Alejandro. Sin voz: Frase fija, Pantalla partida y Marco amarillo. Con clips donde alguien habla: Entrevista, Persona hablando y Palabras destacadas.
- Cada pilar abre en el suyo; si es de clips, abre en «Con mis clips». Los montajes de la otra estética ya no se ofrecen en SoyMotero, ni estos en las demás marcas. Narrado sigue en todas.
- Se revisa antes de armar: textos, portada, tomas y desde qué segundo, quién habla y qué palabras van en grande (`montajes-sm.js`).
- Copia del perfil anterior en `ajustes.respaldo_kit_sm_v3140`. Necesita el obrero v3.11; uno anterior no recibe estos reels.

## v3.14.0 — 2026-12-27
- «Lo grabé yo»: subes tus clips, fotos o una nota de voz y la fábrica arma el reel con tu voz tal cual, sin música. Título los primeros 3 segundos, vehículo completo y luego detalles, cortes secos, subtítulo pequeño y portada con el vehículo. Sirve para varios vehículos, uno solo, un lanzamiento o un duelo.
- Está en Cultura Octano, en Recién salido, ¿Cuál te llevas? y Yo tuve uno. Aparece solo en las marcas que tengan ese montaje en algún pilar.
- Los clips suben por pedazos: si se cae la señal, la subida sigue donde iba (`video_trozo`, `video_armar`, estado «subiendo»).
- Antes de armarlo se revisa: título, portada y subtítulos se editan, los bloques se mueven o se quitan, y salen avisos de lo que hay que mirar.
- La portada del reel se guarda en el panel y se descarga desde «Video y publicar».
- `CON_CLIPS` (`app/perfiles.php`) dice qué montajes se arman con clips. El obrero solo los recibe si es v3.10 o posterior.

## v3.13.0 — 2026-12-26
- SoyMotero: sus propios diseños de carrusel, aprobados por Alejandro: Noticia desde el link, Ficha técnica, Guía por pasos, Encuesta, Frase resaltada, VS, Podio, Fin de semana de carrera y Así le fue a David Alonso, cada uno en sus pilares. Reemplazan los básicos que nadie había usado; copia en `ajustes.respaldo_tipos_sm_v3122`.
- 14 láminas nuevas en `laminas.js` (tipos `m_…`), que en el editor solo se ofrecen en SoyMotero. El podio lleva tres fotos (`foto3`), categoría y sesión.
- Logos 2027 de SoyMotero en siete versiones; los anteriores quedan como quitados. Copia del perfil en `ajustes.respaldo_kit_sm_v3122`.
- El obrero necesita `laminas.py` del 2026-12-26 para escribir estos diseños.

## v3.12.2 — 2026-12-26
- SoyMotero: pilar 12, Competición, con David Alonso como protagonista. Se suma al final; los otros 11 no cambian. Copia del perfil anterior en `ajustes.respaldo_kit_sm_v3121`. El mismo pilar está en SMNCO v1.55.

## v3.12.1 — 2026-12-26
- SoyMotero: ficha de la marca (qué es, lema, público y promesa), tono y cierre dictados por Alejandro, y la regla de escribir «cc» y nunca «cm3».
- Los 11 pilares de SoyMotero quedan con el texto de SMNCO, incluida su línea de formato, y cada uno arranca en su tipo de reel. La prueba, El experto y #SoyMotera abren en guion para grabar.
- Cuatro logos de SoyMotero: completo y símbolo, para fondo oscuro y claro. Copia del perfil anterior en `ajustes.respaldo_kit_sm_v312`.

## v3.12.0 — 2026-12-26
- Usuarios en Ajustes: cada uno con su nivel (Solo ver, Revisor, Editor o Administrador) y las marcas que puede ver. Los usuarios que ya existían siguen como administradores.
- El permiso se comprueba en el servidor en cada pedido (`app/permisos.php`). Una acción nueva que no se anote ahí queda solo para administradores.
- Cambiar la contraseña de alguien cierra sus sesiones abiertas. Nadie se puede quitar ni bajar de nivel a sí mismo.

## v3.11.2 — 2026-12-26
- Cultura Octano: sale el diseño Póster de Bandera a cuadros, que sigue con Noticia y Colección. Copia en `ajustes.respaldo_poster_co`.

## v3.11.1 — 2026-12-26
- Una sola carta de colección para el Versus y la Colección: cabecera de color con código, país y bandera, franja azul con el nombre y los datos sobre amarillo, en papel envejecido (tinta cálida, rayones, esquinas gastadas y un doblez). Cada carta se gasta distinto.
- El cierre de la Colección abre en abanico las mismas cartas del carrusel. La caja también se ve usada.
- En la carta, «Marca» pasa a ser «Clase» (Naked bicilíndrica); la marca va con el modelo. Los diseños guardados se actualizan solos, con copia en `ajustes.respaldo_cartas_co_v311`.

## v3.11.0 — 2026-12-25
- Montajes de reel: Narrado (el de siempre), Una frase, Frases que se suman, Titular fijo, Versus animado y Explicado animado. Se escogen al crear, con una muestra de cada uno. Necesitan el obrero v3.9; uno más viejo no los recibe.
- Cada pilar guarda sus montajes en orden (Marcas › pilar › Reel). Los de Cultura Octano ya quedan puestos según sus referentes.
- La revisión del guion muestra los campos de cada montaje: la frase, los rivales, los rótulos y de dónde sale cada imagen.
- Desde la revisión se pueden subir fotos o clips. Si un video falla al armarse, se ve la razón y se puede corregir y aprobar otra vez.

## v3.10.0 — 2026-12-25
- Formatos nuevos de carrusel: Versus (enfrentados, tarjetas y cara a cara), Colección (caja, cartas y cierre), Noticia, Ficha técnica, Póster y Frase resaltada. Se ven igual en el panel y en el PNG final.
- El editor suma foto sin fondo, barra al lado del texto, palabras resaltadas entre *asteriscos* y logo de un solo color.
- El obrero quita el fondo a las fotos donde el diseño lo pide. Si el recorte no queda bien, deja la foto normal con marco.
- Cultura Octano: 8 fondos, 10 diseños repartidos en sus 7 pilares y 15 referentes de reel ya estudiados. Todo sale de `semillas/cultura-octano/formatos.json`.
- Los tipos básicos de Cultura Octano que nadie había tocado se retiran. Copia en `ajustes.respaldo_tipos_co_v395`; el kit anterior, en `ajustes.respaldo_kit_co_v395`.
- Un título con una palabra muy larga se achica en vez de partirla.

## v3.9.5 — 2026-12-25
- Cultura Octano con sus cuatro logos: completo y símbolo, para fondo oscuro y claro (salen de `semillas/cultura-octano/`).
- Cada marca decide en Identidad si los clips de otros llevan el crédito del autor. En Cultura Octano va apagado. Las fotos con licencia libre siguen con su crédito en la descripción, porque la licencia lo exige.

## v3.9.4 — 2026-12-25
- Marcas › Identidad tiene cuatro casillas nuevas: Qué es, Lema, A quién le habla y Qué promete. La IA las lee en todo lo que escribe.
- Ficha de Cultura Octano: tono picante y polémico, clips y memes virales permitidos con algo propio encima, reels contados con voz de 60 segundos o más y piezas virales desde 5. Respaldo en `ajustes.respaldo_kit_co_v393`.

## v3.9.3 — 2026-12-25
- Cultura Octano queda con 7 pilares: Recién salido, Hoy en el motor, Bandera a cuadros, ¿Cuál te llevas?, Yo tuve uno, No te la creo y Frases y memes (nuevo). Lo hecho en Carro de película y Suena a motor pasa a No te la creo. Respaldo en `ajustes.respaldo_kit_co_v392`.

## v3.9.2 — 2026-12-25
- En Crear las marcas salen como tarjetas, con el logo grande y el nombre debajo.

## v3.9.1 — 2026-12-25
- El símbolo de cada marca sale junto a su nombre en los botones de marca (Crear, Inicio, Ideas y Piezas). Van en `iconos/`; una marca nueva usa su logo principal.

## v3.9 — 2026-12-25
- Todo cuelga de Marca → Pilar → Formato (carrusel, reel, historia). Lo que se deja vacío se hereda de arriba.
- Menú de 6: Inicio, Crear, Ideas, Piezas, Marcas y Ajustes. Crear reúne carrusel, reel y guion para grabar; Piezas reúne todo lo hecho, con filtro por pilar.
- Perfiles cargados: Cultura Octano (8 pilares), SoyMotero (11) y Motos y Accesorios (5), con regla, ganchos y estructura para reel y carrusel.
- Cada pilar tiene sus tipos de carrusel y sus referentes de reel. Los tipos sin pilar sirven para toda la marca. El carrusel y el guion para grabar ya siguen el pilar.
- En reel se puede cambiar por pilar: estructura, palabras, indicaciones, CTA, voz y acento.
- Nadie pierde nada: los pilares viejos quedan como alias (videos y referentes no se tocan), sus estructuras se pueden traer con "Traer una estructura anterior" y el kit completo queda en `ajustes.respaldo_kits_v38`.
- Un tipo general "Una idea por lámina" por marca, y tipos básicos para las marcas que no tenían ninguno.
- Historias: se guarda la configuración, todavía no se producen.
- La herencia se resuelve en `app/perfiles.php`: no hay que actualizar el obrero. Columnas nuevas `pilar` en `plantillas` y `piezas` (se crean solas).


## v3.8 — 2026-12-23
- Marcas: variaciones del logo (para fondo oscuro, claro o cualquiera) y elementos gráficos (fondo, marco o adorno). PNG, JPG, WEBP o SVG.
- La lámina usa sola el logo que se lee sobre su fondo. En el editor se cambia la versión, el tamaño y la posición.
- Elementos en láminas de tipos y carruseles: arrastrar, tamaño, giro, transparencia y delante o detrás del texto. Los del tipo salen en sus carruseles nuevos.
- Al estudiar un referente, la fábrica propone elementos de la marca donde encajen. Necesita el obrero 3.8.
- Arreglado: pasar de Carruseles a Crear video dejaba esa pantalla sin abrir (desde la v3.5).

## v3.7 — 2026-12-23
- Los tipos se crean por partes: captura de portada, capturas de internas (hasta 8 diseños) y captura de cierre (opcional). Cada parte copia solo su captura.
- Se escoge cuántas internas lleva el carrusel o se deja que decida la fábrica. Quien escribe elige el diseño de cada interna.
- Desde el editor del tipo se cambia una parte o se agregan internas sin rehacer lo demás. Los ajustes de diseño se aplican a una lámina, a las internas o a todas.
- Los tipos y carruseles anteriores siguen igual. Necesita el obrero 3.7.

## v3.6 — 2026-12-23
- Carruseles con link o sin link. Con link, la fábrica lee la página o el video y saca de ahí la información y las fotos; el enfoque es opcional.
- Las fotos del link van marcadas, con crédito, y un botón las cambia por fotos de licencia libre. Las que no se usan quedan en el editor.
- Columna nueva `link` en `piezas` (se crea sola). Necesita el obrero 3.6.

## v3.5 — 2026-12-23
- Productor de carruseles: tema + tipo → textos investigados y fotos → vista previa → ajustes → PNG finales en Drive (`<marca>/CARRUSELES`) y descarga desde el panel.
- Tipos de carrusel (hasta 10 por marca), cada uno con sus referentes: de las capturas se saca el diseño y la forma de contar. Se aprueban antes de usarse.
- Editor con vista previa al instante: texto, foto (subir, buscar, encuadrar), tamaños, posición, colores, orden de láminas y ajustes escritos. Se guarda solo.
- Fotos con licencia comercial de Openverse (Flickr y Wikimedia) y Wikimedia Commons, con crédito en el copy.
- `laminas.js` dibuja la vista previa y también el PNG final. Tablas nuevas: `plantillas` y `piezas` (se crean solas).
- Necesita el obrero 3.5: reiniciarlo después de publicar.

## v3.4 — 2026-12-11
- "💾 Guardar" en videos, noticias y sugerencias: queda como idea para después, sin gastar IA.
- "Sugeridos" ahora es "Guardados": links pegados e ideas guardadas, con "Para grabar", "Adaptar con Gemini" y paginación.

## v3.3 — 2026-12-10
- Guionista para grabar (modelo MotorMind): intención, duración, tipo y CTA; guion toma por toma con música y utilería.
- Calificación de viralidad hecha por una IA distinta a la que escribe. Pedir cambios, copiar, modo grabar y mandar a la fábrica.

## v3.2 — 2026-12-10
- "No me interesa" en videos, noticias y sugerencias: sale del feed y no vuelve en las búsquedas. Se puede restaurar.
- Un solo espacio por búsqueda (radar, tus versiones, ideas pedidas) que se actualiza ahí mismo.
- Paginación en el feed y en las sugerencias.

## v3.1 — 2026-12-10
- Videos sugeridos: repositorio de links que guardas tú (YouTube, Shorts, Instagram, TikTok, Facebook), con nota, vista previa y "Adaptar con Gemini".

## v3.0.1 — 2026-12-10
- Feed del radar en Ideas: Shorts, videos y noticias, con reproducción dentro del panel.
- Solo virales: lo más visto del último mes y un mínimo de vistas a elegir.
- Términos en inglés y botón "Adaptar con Gemini" para proponer la versión en español.
- Los enlaces largos ya no se salen de las tarjetas.

## v3.0 — 2026-12-10 (primera entrega: radar y sugeridor)
- Radar de nicho en Ideas: términos y canales de YouTube por marca, noticias y tendencias de Colombia.
- Sugeridor diario o semanal a la hora elegida, o con "Guardar y buscar ahora". Cada idea trae pilar, pieza y enlace a la señal.
- Pendiente: guionista para grabar, referentes por línea y pieza, carruseles con plantilla, estructura Marca → Línea → Pieza → Receta.

## v2.2 — 2026-12-02
- Crear › "Clips de redes": links de TikTok, Instagram o YouTube Shorts, uno por línea, con segundos opcionales (`0:12-0:15`) y una nota de lo que muestra.
- El obrero los baja con yt-dlp y corta máximo 4 s, SIN el audio original. Si la escena dura más, va en cámara lenta suave y luego congela el último cuadro. Sin segundos, toma el plano más largo sin cortes.
- El crédito (`Clip: @usuario · Plataforma`) sale abajo durante la escena y se agrega a los créditos de la descripción.
- Claude usa cada clip en una sola escena, como condimento. Si un clip no baja, esa escena usa una foto.
- Instagram suele pedir sesión: en `obrero/config.json`, `"cookies_navegador": "edge"` (o `"chrome"`, `"firefox"`).

## v2.1.1 — 2026-12-02
- Marcas › Editar kit: al elegir una voz suena una muestra, y el botón ▶ la repite. Las muestras están en `voces/` (edge-tts a +8 %).
- Cultura Octano con su identidad final en las semillas: acento #FF4A1C y fondo #0E0E0E.

## v2.1 — 2026-12-02
- Logo por marca (Marcas › Editar kit): sale arriba en cada video en lugar del nombre.
- Referencias de estilo por marca y por pilar: link (YouTube/TikTok) o video subido. El obrero lo estudia (transcripción, cortes, cuadros) y Claude escribe una guía (gancho, ritmo, voz, textos, qué imitar y qué evitar) que se aplica a los guiones de esa marca.
- Uso de Claude en tokens y tareas por marca, sin dólares.
- Límite de subida a 256 MB (.user.ini).

## v2.0 — 2026-12-02
- Panel web multi-marca con login (Producción, Crear, Ideas, Videos, Marcas, Ajustes). Identidad "la fábrica.", modo claro y oscuro, menú hamburguesa en celular.
- Pilares por marca con su estructura de guion editable. Semillas: 8 pilares de Cultura Octano, 5 de SoyMotero, 4 de Motos y Accesorios, con las reglas de cada marca.
- Flujo: idea → investigación con fuentes (Claude) → guion → revisión (voz de prueba, edición, pedir cambios) → render → Drive → revisión final de Claude → publicar.
- Generador de ideas por pilar que evita repetir temas ya hechos.
- Obrero en el PC: Claude Code con el plan Pro, edge-tts, Wikimedia/Pexels/archivos propios, kit de animaciones (contador, línea de tiempo, versus, sello, diálogo, ranking, lista), dos voces.
- Uso de Claude por marca en los últimos 7 días (equivalente en US$, no se paga).
