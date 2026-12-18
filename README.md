# La Evolución del Equilibrio — Simulador Visual e Interactivo de Teoría de Juegos Evolutiva (EEE)

🌐 **Demo en vivo (GitHub Pages):** https://hiramserra.github.io/equilibrium--game/

Aplicación web **100% estática, gratuita ($0 USD), interactiva y gamificada en español**, inspirada en *The Evolution of Trust* de Nicky Case y lista para publicarse en **GitHub Pages**.

## Motores incluidos
1. **Halcón vs. Paloma (2 estrategias):** Conflicto por recursos ($V$), costo de pelea ($C$), equilibrios puros y equilibrios evolutivamente estables mixtos ($p^* = V/C$).
2. **Dilema del Prisionero Iterado (3 estrategias):** *Siempre Cooperar*, *Siempre Traicionar* y *Tit-for-Tat (Ojo por Ojo)* con horizonte de repetición $m$ (*la sombra del futuro*), umbral crítico biestable $x_{TFT}^*$ y Triángulo Simplex en vivo.

## Ejecución local

```bash
npm install
npm run dev
```

Para compilar los archivos estáticos de producción (`dist/`) con rutas relativas (`base: './'`):

```bash
npm run build
```
