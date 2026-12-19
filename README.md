# ⚖️ La Evolución del Equilibrio — Simulador Interactivo de Teoría de Juegos Evolutiva (EEE)

[![Demo en Vivo](https://img.shields.io/badge/Demo_en_Vivo-GitHub_Pages-F59E0B?style=for-the-badge&logo=github)](https://hiramserra.github.io/equilibrium--game/)
[![React](https://img.shields.io/badge/React_18-Vite_6-0EA5E9?style=for-the-badge&logo=react)](https://react.dev/)
[![Licencia](https://img.shields.io/badge/100%25_Est%C3%A1tica-Costo_0_USD-10B981?style=for-the-badge)](https://hiramserra.github.io/equilibrium--game/)

🌐 **Pruébalo en vivo aquí:** [https://hiramserra.github.io/equilibrium--game/](https://hiramserra.github.io/equilibrium--game/)

---

## 📖 ¿Qué es y qué hace esta aplicación?

**La Evolución del Equilibrio** es un simulador web **visual, interactivo y gamificado en español** —inspirado en *The Evolution of Trust* de Nicky Case— diseñado para experimentar de forma intuitiva con la **Teoría de Juegos Evolutiva** y los **Equilibrios Evolutivamente Estables (EEE)**.

A diferencia de una calculadora tradicional de gráficas, el simulador permite **ver físicamente cada juego desarrollarse** entre **50 agentes animados** (encontrándose, compitiendo, cooperando, traicionando y respondiendo con reciprocidad) y **observar la selección natural en acción** generación tras generación, respaldada en tiempo real por curvas analíticas, espacio de fases y narración dinámica.

---

## 🎮 Visualización Sincronizada en Tiempo Real

Cada generación integra la **Ecuación del Replicador** y la traduce simultáneamente en tres vistas interactivas:

1. **🏟️ La Arena Viva 2D (Canvas a 60 FPS · 50 Agentes Expresivos)**
   * **Fase 1 — Encuentro:** Los 50 personajes se desplazan y forman 25 parejas aleatorias cara a cara.
   * **Fase 2 — Duelo y Pagos:** Micro-animaciones en vivo (`💥` choques, `🏳️` retiradas, `🤝` cooperación, `🗡️` traición, `🪞` defensa recíproca) con pagos flotantes.
   * **Fase 3 — Evolución Visible:** Las estrategias con pago superior al promedio emiten **ondas expansivas** que convierten gradualmente a los agentes de estrategias menos exitosas.
   * **Mutaciones en vivo (`+5%`):** Inyección instantánea de agentes mutantes con halo dorado pulsante (`¡Mutante!`) para rastrear si logran invadir o se extinguen.
2. **🔍 Cámara de Duelo "1 vs. 1" (¿Cómo se juega?)**
   * Visor táctico ampliado (en modo automático sincronizado con la Arena o selección manual de rivales).
   * Muestra la disputa por el recurso central en *Halcón vs. Paloma* o la **tira animada ronda por ronda (`R1` … `Rm`)** en el *Dilema del Prisionero Iterado*.
3. **📊 Respaldo Analítico y Narrador Evolutivo**
   * **Gráfica de Evolución Temporal (`0%` – `100%`):** Curvas históricas con línea punteada del equilibrio teórico ($p^*$) o umbral crítico ($x_{TFT}^*$).
   * **Triángulo Simplex / Diagrama Ternario 2D:** Trayectoria baricéntrica en vivo de $(x_C, x_D, x_{TFT})$ hacia los vértices de equilibrio.
   * **Matriz de Pagos Dinámica + Narrador en Vivo:** Tabla interactiva `2×2` o `3×3` con pagos esperados y explicación en español natural de lo que ocurre en cada generación.
   * **Audio Procedural (Web Audio API):** Efectos de sonido sintetizados en el navegador (sin archivos externos) con botón de silencio.

---

## 🧪 Modos de Juego

### 1. Modo Laboratorio (Sandbox)
Experimentación libre con controles de velocidad (*Lenta / Didáctica*, *Normal*, *Rápida*), avance paso a paso (`+1 Gen`), edición de pagos en caliente e inyección de mutaciones en **dos motores clásicos** y **8 escenarios narrativos**:

* **Motor 1 — Halcón vs. Paloma (2 estrategias):**
  * *Escenarios:* Biología (Clásico), Economía Industrial (Guerra de Precios), Ciencia Política (Polarización) e Instituciones (Corrupción vs. Cumplimiento).
  * *Parámetros:* Valor del recurso ($V$), Costo del conflicto ($C$) y proporción inicial ($p_0$).
* **Motor 2 — Dilema del Prisionero Iterado (3 estrategias: *Siempre Cooperar*, *Siempre Traicionar* y *Tit-for-Tat*):**
  * *Escenarios:* Clásico, Comercio Internacional, Fiscalidad y Bienes Públicos, y Coaliciones Políticas.
  * *Parámetros:* Pagos $T, R, P, S$ (con alerta automática si se violan $T > R > P > S$ o $2R > T + S$), número de rondas por encuentro $m$ (*"la sombra del futuro"*) y 3 sliders de población inicial vinculados al `100%`.

### 2. Modo Reto (Diseñador de Políticas Públicas)
Campaña gamificada de **5 niveles progresivos** (progreso guardado localmente en `localStorage`). Cada reto exige simular al menos **50 generaciones** para validar la reforma institucional:

| Nivel | Motor | Misión de Política Pública | Meta de Victoria (Gen ≥ 50) |
| :---: | :--- | :--- | :--- |
| **1** | Halcón-Paloma | **Pacificar el conflicto:** Con $V=6$ y `80%` inicial de agresores, calibrar sanciones ($C$). | Lograr **≥ 60%** de población pacífica. |
| **2** | Halcón-Paloma | **Resistir invasión mutante:** Inicia `100%` Palomas; en Gen 10 irrumpe `+5%` Halcones. | Que los Halcones **nunca superen el 25%**. |
| **3** | Halcón-Paloma | **Destruir el equilibrio mixto:** Arrancando con solo `10%` de Estrategia A, ajustar $V$ y $C$. | Alcanzar un **EEE puro (100%)**. |
| **4** | Prisionero Iterado | **La sombra del futuro:** Mundo hostil (`80%` Traicionar, `20%` Tit-for-Tat). Ajustar rondas $m$. | Que *Tit-for-Tat* supere el **90%** ($m \ge 5$). |
| **5** | Prisionero Iterado | **La trampa de los ingenuos:** Evitar que `5%` de oportunistas exploten al `70%` de ingenuos. | Conservar **> 85%** de cooperación (`C + TFT`). |

---

## 📐 Modelos Matemáticos Implementados

La evolución poblacional está gobernada por funciones puras de la **Ecuación del Replicador** (`src/engine/replicator.js`):

$$\dot{x}_i = x_i \left( u_i(x) - \bar{u}(x) \right)$$

* **Halcón vs. Paloma:**
  * Si $V \ge C \implies$ **EEE puro** en Estrategia A ($p^* = 100\%$).
  * Si $V < C \implies$ **EEE mixto** estable en $p^* = \frac{V}{C}$.
* **Dilema del Prisionero Iterado ($m$ rondas):**
  * Si $m \le \frac{T - P}{R - P} \implies$ *Siempre Traicionar* es el único EEE global.
  * Si $m > \frac{T - P}{R - P} \implies$ Sistema **biestable** entre *Siempre Traicionar* y *Tit-for-Tat*, separado por el umbral crítico de invasión (con $x_C = 0$):

$$x_{TFT}^* = \frac{P - S}{m(R - P) - T + 2P - S}$$

---

