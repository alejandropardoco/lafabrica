# la fábrica.

Panel para producir shorts verticales (YouTube Shorts, TikTok, Reels) para varias marcas, sin pagar APIs.

- Dirección: https://lafabrica.alejandropardo.co
- Hosting: Hostinger Business (PHP + MySQL), mismo plan que SMNCO.
- Despliegue: cada push a `main` se instala solo (hPanel › Avanzado › Git › Implementación automática).

## Cómo funciona
1. En **Crear** eliges marca, pilar y formato, escribes el tema (o pides ideas) y lo generas. Lo hecho queda en **Piezas**.
2. El **obrero** (el PC de Alejandro, carpeta `Desktop\LA FABRICA\obrero`) pregunta al panel cada pocos segundos si hay trabajo:
   - **Ideas / guion / revisión final**: Claude Code con el plan Pro (sin API paga), con búsqueda web y fuentes.
   - **Voz**: edge-tts. **Imágenes**: Wikimedia, Pexels (opcional) o archivos subidos. **Animaciones**: kit propio en Remotion.
   - **Render**: Remotion + ffmpeg en el PC. El MP4 final va a Google Drive (`Mi unidad\LA FABRICA\<marca>`).
3. Al panel solo suben la voz de prueba, una vista previa liviana (540p) y la miniatura.

## Archivos
| Archivo | Para qué |
|---|---|
| `index.html` | La interfaz: inicio, ideas, detalle de un reel y ajustes. |
| `crear.js` · `perfiles.js` · `carruseles.js` · `marca.js` | Crear y Piezas · perfil de marca y pilares · editor de láminas · logos y elementos. |
| `app/perfiles.php` | Pilares de cada marca, migración y herencia marca → pilar → formato. |
| `api.php` | API del panel (sesión) y del obrero (cabecera `X-Obrero` con el código). |
| `install.php` | Instalación: conecta MySQL, guarda la configuración fuera de `public_html`, crea tablas, marcas iniciales y el admin. Solo sirve una vez. |
| `app/db.php` | Conexión, tablas y utilidades. |
| `app/semillas.php` | Marcas y pilares iniciales (Cultura Octano, SoyMotero, Motos y Accesorios). |
| `archivos/` | Vistas previas, voces y fotos subidas (no se sirve directo, solo por `api.php` con sesión). |

## Configuración (no va en el repositorio)
`lafabrica-config.php` la crea `install.php` en la carpeta del dominio, fuera de la carpeta pública. Contiene solo la conexión a MySQL.

## Versiones
Ver `VERSIONES.md`. Para volver atrás: `git checkout vX.Y -- .`, commit y push. Los datos viven en MySQL y no cambian.
