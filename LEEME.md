# Lewis paso a paso (PWA)

HTML, CSS y JavaScript sin dependencias ni base de datos. El progreso se guarda en cada teléfono.

## Publicar en el VPS

**Con Dokploy:** suba esta carpeta a un repositorio de GitHub, cree una aplicación con tipo de compilación *Dockerfile*, puerto 80, asigne el dominio y active HTTPS (Let's Encrypt).

**Sin Docker:** copie todos los archivos a la carpeta pública del dominio o a una subcarpeta. Las rutas son relativas.

HTTPS es obligatorio para instalarla y para usarla sin conexión.

## Instalar en el teléfono

- Android (Chrome): botón «Instalar en el teléfono» o menú ⋮ → Instalar aplicación.
- iPhone (Safari): Compartir → Agregar a pantalla de inicio.

## Modificar

- `datos.js`: moléculas, niveles y elementos. Copie una línea `M(...)` para agregar otra fórmula. La explicación paso a paso y la corrección se generan solas.
- `banco.js`: conjuntos adicionales (90 fórmulas; `c` indica el conjunto).
- `resolver.js`: interpreta las fórmulas escritas y deduce su estructura. Admite hasta 12 átomos, 7 de ellos distintos de H y 4 carbonos, en cadena abierta.
- `quimica.js`: conteo, validación, mensajes de error y carga formal.
- `sw.js`: aumente `VERSION` cada vez que publique cambios.

Tipografía Atkinson Hyperlegible, licencia en `fonts/LICENCIA-OFL.txt`.
