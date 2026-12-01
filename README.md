# ALGE-BRA · Buscador de teoremas de Álgebra Lineal

Página web para buscar los teoremas y definiciones de Álgebra Lineal de los apuntes **AL 1 – AL 5** (ESCOM-IPN), con dos formas de ordenarlos:

- **Diapositivas:** el orden de los archivos AL 1 a AL 5.
- **Clase (cuaderno):** el orden y la numeración vistos en clase (hasta el Teorema 2.22, cuaderno del 30/NOV/2026).

## Funciones

- Búsqueda por número ("1.31"), nombre ("Cramer") o concepto ("transpuesta"), sin importar acentos.
- Filtros por documento, tipo (teorema / definición) y tema.
- Ficha completa con enunciado desglosado, explicación sencilla, hipótesis, conclusión, ejemplo, error común y notas personales.
- Teoremas guardados, historial de búsquedas y modo oscuro (se guardan en el navegador).

## Ejecutar en tu computadora

Necesitas [Node.js](https://nodejs.org) 18 o más reciente.

```bash
npm install
npm run dev
```

## Publicación

Cada vez que se sube un cambio a la rama `main`, GitHub Actions construye la página y la publica en GitHub Pages
(activa **Settings → Pages → Source: GitHub Actions** la primera vez).

## Actualizar el orden de clase

Edita la lista `CLASS_ORDER` en `src/App.jsx`: cada renglón une una ficha con el número que usó el profesor en clase.
