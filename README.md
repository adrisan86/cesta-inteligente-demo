# Cesta Inteligente · Demo

Planificador de compra de ejemplo, en español, para comparar el coste de una lista completa en una sola tienda con el menor coste repartido entre varias. Incluye favoritos, buscador, cantidades, artículos no disponibles y lista de ejemplo.

## Ejecutar

No tiene dependencias de JavaScript, backend ni cuentas. Desde la raíz:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8080`. Usa **Cargar ejemplo** para ver la comparación, o elige artículos y ajusta las cantidades. Los favoritos y la lista se guardan en el almacenamiento local del navegador cuando está disponible.

## Datos y alcance

Tiendas, precios y cesta de ejemplo son **ficticios**. Cada precio es por el envase que se muestra; una cesta incompleta no participa en el cálculo de la mejor tienda única. El ahorro no contempla el coste de desplazamiento. No compara precios actuales, no usa cuentas, no registra visitas y no recoge información de tiendas. No usa imágenes ni archivos de la instalación personal. Es una implementación independiente del concepto, no una copia del sistema real.

Los ejemplos se editan en `planner.mjs`, con precios en céntimos y `null` para un artículo no disponible.

## Pruebas

Con Node.js 18 o posterior:

```sh
node --test test.mjs
```
