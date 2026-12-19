# Plan Fútbol — Catálogo

Catálogo web estático (HTML, CSS y JavaScript sin frameworks) para GitHub Pages.

## Editar el catálogo
Todo está en **`products.json`**:

- **Marcar como agotada:** cambia `"disponible": true` por `"disponible": false`.
- **Cambiar precio:** edita `"precio"` de esa camiseta.
- **Combo regalo:** las camisetas con `"foto_regalo"` salen en "Ideas de regalo" con la opción combo. Su precio general es `"precio_regalo"` (arriba del archivo, hoy 70). Para cambiarlo solo en una camiseta, ponle `"precio_regalo"` a esa camiseta.
- **Tallas:** lista entre corchetes, p. ej. `"tallas": ["S", "M"]`. Vacía `[]` muestra "Consúltanos la talla".
- **Categorías:** `"Selecciones"`, `"Clubes"` u `"Otros"`.
- **Agregar una camiseta:** copia un bloque `{ ... }`, cambia el `id` (único, sin espacios), los textos y las rutas de `fotos`. Separa los bloques con coma.
- **WhatsApp:** número en formato internacional sin `+` ni espacios en `"whatsapp"`.

## Fotos nuevas
1. Pon el original en `fotos-originales/` (no se sube a GitHub).
2. Agrega la línea `"archivo original": "nombre-final.webp"` en `tools/photo-map.json`.
3. Ejecuta `python tools/optimize.py` (requiere Pillow). Genera WebP ≤1200 px, sin metadatos/GPS, en `images/`.

## Probar en local
```
python -m http.server 8080
```
y abre http://127.0.0.1:8080
