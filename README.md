# Generador de Mecánicas (Tragaperras de Ideación de Videojuegos)

Aplicación web 100 % frontend con estética de máquina tragaperras arcade para generar combinaciones creativas de **Verbos de Mecánicas** y **Fricciones / Restricciones** orientadas al diseño de videojuegos.

## Funcionamiento

- **Carretes independientes:** Al pulsar el botón de girar, tirar de la palanca lateral o presionar la barra espaciadora, ambos carretes giran con animación física y se detienen revelando un verbo y una fricción aleatoria.
- **Bloqueo individual (`HOLD`):** Cada carrete puede bloquearse de forma independiente para conservar un verbo o una fricción mientras se vuelve a girar el otro.
- **Cooldown de 20 palabras:** Opción en la barra superior para evitar que se repitan los últimos 20 resultados de cada carrete.
- **Audio arcade sintetizado:** Efectos de sonido generados en tiempo real mediante la Web Audio API (sin archivos de audio externos), con botón para silenciar.
- **Historial dual y exportación:**
  - Modo **Separados**: registra listas independientes de verbos y fricciones.
  - Modo **Combinados**: registra pares `Verbo + Fricción`.
  - Permite copiar el historial al portapapeles en texto plano, formato Markdown o con plantilla de análisis de diseño.

## Implementación y estructura

El proyecto está construido con HTML, CSS (Tailwind CSS vía CDN + estilos personalizados) y JavaScript vanilla modularizado, sin proceso de build ni dependencias npm:

```text
generador_de_mecanicas/
├── index.html              # Estructura principal de la interfaz
├── index.old.html          # Respaldo de la versión monolítica original
├── README.md               # Documentación del proyecto
├── styles/
│   └── styles.css          # Estilos arcade, animaciones de carretes y luces LED
└── scripts/
    ├── verbos.js           # Diccionario global window.VERBS_DICTIONARY (346 verbos)
    ├── fricciones.js       # Diccionario global window.FRICTIONS_DICTIONARY (217 fricciones)
    ├── audio.js            # Motor de audio sintetizado con Web Audio API
    ├── state.js            # Estado global de la aplicación y referencias al DOM
    ├── marquee.js          # Animación de luces LED de la marquesina arcade
    ├── reels.js            # Lógica de carretes, animación y selección aleatoria
    ├── history.js          # Gestión del historial dual y copiado al portapapeles
    ├── loader.js           # Inicialización de contadores y carretes desde los diccionarios
    └── main.js             # Punto de entrada y registro de eventos de interfaz
```

### Cómo ejecutar

Al no depender de `fetch()` para cargar archivos externos, funciona directamente abriendo `index.html` en cualquier navegador moderno o mediante un servidor estático local:

```bash
python -m http.server 8080
```
