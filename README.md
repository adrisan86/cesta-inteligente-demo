# Smart Grocery Basket

Planificador de compra de ejemplo, en español, para comparar el coste de una lista completa en una sola tienda con el menor coste repartido entre varias. Incluye favoritos, buscador, cantidades, artículos no disponibles y lista de ejemplo.

## Ejecutar

No tiene dependencias de JavaScript, backend ni cuentas. Desde la raíz:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8080`. Usa **Cargar ejemplo** para ver la comparación, o elige artículos y ajusta las cantidades. Los favoritos y la lista se guardan en el almacenamiento local del navegador cuando está disponible.

## ¿Cuándo compensa otra parada?

Carga el ejemplo y mueve el control de desplazamiento. Para la misma cesta de cinco unidades, el resultado cambia así.

| Cada tienda adicional | Mejor combinación | Compra | Desplazamiento | Total |
|---|---|---:|---:|---:|
| 0,00 € | A + B + C | 6,47 € | 0,00 € | 6,47 € |
| 0,10 € | B + C | 6,53 € | 0,10 € | 6,63 € |
| 0,30 € | A | 6,79 € | 0,00 € | 6,79 € |

El planificador evalúa los siete subconjuntos posibles de tres tiendas y asigna cada producto al precio disponible más bajo de cada conjunto. Cuenta solo las paradas usadas. En caso de empate, prioriza menos visitas. Si falta un artículo en todas las tiendas, muestra los subtotales y señala el producto agotado. El cálculo usa céntimos enteros y no intenta optimizar distancias reales.

## Datos y alcance

Tiendas, precios y cesta de ejemplo son **ficticios**. Cada precio es por el envase que se muestra; una cesta incompleta no participa en el cálculo de la mejor tienda única. El desplazamiento tiene un coste fijo por parada adicional que puedes ajustar. La primera visita siempre es gratuita. No compara precios actuales, no usa cuentas, no registra visitas y no recoge información de tiendas. No usa imágenes ni archivos de la instalación personal. Es una implementación independiente del concepto, no una copia del sistema real.

Los ejemplos se editan en `planner.mjs`, con precios en céntimos y `null` para un artículo no disponible.

## Pruebas

Con Node.js 18 o posterior:

```sh
node --test test.mjs
```

Las pruebas contrastan las 255 selecciones posibles del catálogo (una unidad de cada producto elegido) con todas las asignaciones válidas en cuatro escenarios de desplazamiento. También cubren cantidades, empates y falta de existencias.
