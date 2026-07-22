# 🎮 Math Adventure: El Tesoro Numérico

¡Bienvenido a **Math Adventure: El Tesoro Numérico**! Un videojuego educativo interactivo que combina la exploración de mundos en 2D y mecánicas de rol (RPG) con la resolución de retos matemáticos adaptativos. Diseñado con tecnologías web modernas, ofrece una experiencia inmersiva y gamificada para motivar el aprendizaje de las matemáticas en niños y jóvenes.

---

## 📖 Descripción del Juego

En **Math Adventure: El Tesoro Numérico**, el jugador asume el rol de un intrépido explorador que recorre diferentes mundos en busca de cofres antiguos. Cada cofre contiene un "tesoro numérico", pero está protegido por un candado mágico que solo se abre resolviendo un reto matemático.

### Características Clave
*   **Mundos y Stages**: El juego consta de **4 Stages (mundos)** temáticos. Cada Stage contiene **5 niveles (cofres)** más un **portal mágico** que permite viajar al siguiente stage.
*   **Retos Matemáticos Dinámicos**: Los desafíos varían según el nivel y el stage en el que se encuentre el jugador:
    *   **Conteo (Count)**: Contar elementos animados (emojis) en la pantalla.
    *   **Identificación (Identify)**: Reconocer números entre múltiples opciones.
    *   **Suma (Sum)**: Resolver operaciones de adición de diversa complejidad.
    *   **Resta (Subtraction)**: Resolver operaciones de sustracción asegurando resultados positivos.
    *   **Operación Combinada (Combined)**: Desafíos sorpresa mixtos (sumas o restas).
*   **Dificultad Adaptativa**: El juego cuenta con tres niveles de dificultad preestablecidos (**Básico, Intermedio y Experto**). Adicionalmente, cuenta con un sistema dinámico que reduce temporalmente la dificultad del reto en caso de que el jugador falle repetidamente (2 o más intentos incorrectos), evitando la frustración y fomentando el aprendizaje a través del error.
*   **Sistema de Recompensas**: Cada cofre resuelto premia al jugador con **monedas** y **estrellas**, que se acumulan en el perfil.
*   **Guardado Automático**: El progreso del juego (nivel máximo desbloqueado, monedas, estrellas y estado de los cofres) se guarda automáticamente para que el jugador pueda continuar su aventura en cualquier momento.

---

## 🛠️ Ficha Técnica de la Arquitectura

El juego está diseñado bajo una arquitectura híbrida moderna que separa el motor de renderizado y físicas en 2D de la interfaz de usuario (UI), logrando un rendimiento óptimo y una estética visual muy cuidada.

### 1. Stack Tecnológico Principal
*   **Motor de Videojuegos**: [Phaser v4.x](https://phaser.io/) - Maneja el renderizado de gráficos 2D, el ciclo de vida del juego (Update/Render loop), la física del personaje y las colisiones con los cofres.
*   **Framework UI**: [React v19.x](https://react.dev/) - Utilizado para construir las capas superiores de la interfaz de usuario (HUD, diálogos de retos, pantallas de carga y transiciones).
*   **Estilos**: [TailwindCSS v4.x](https://tailwindcss.com/) & CSS Vanilla - Proporciona una interfaz visual responsiva, moderna y con micro-animaciones premium.
*   **Gestión de Estado**: [Zustand v5.x](https://zustand-demo.pmnd.rs/) - Almacén centralizado de estado reactivo y ligero para sincronizar la progresión entre el canvas de Phaser y la interfaz de React.
*   **Motor de Animaciones**: [GSAP v3.15](https://greensock.com/gsap/) - Controla las animaciones complejas de entrada y salida de los modales y HUD en la capa de React.
*   **Servicio de Audio**: [Howler.js v2.2](https://howlerjs.com/) - Controla el audio posicional y ambiental, incluyendo música de fondo en bucle y efectos de sonido de alta fidelidad.
*   **Herramienta de Construcción**: [Vite v8.x](https://vitejs.dev/) & [TypeScript](https://www.typescriptlang.org/) - Garantiza un empaquetado rápido, tipado estático seguro y desarrollo ágil.

---

### 2. Estructura de Módulos (Arquitectura de Software)

La arquitectura sigue una organización modular limpia, dividida de la siguiente manera:

```
src/
├── config/             # Configuración estática del juego y de los niveles.
├── game/               # Núcleo del juego en Phaser (Motor 2D).
│   ├── entities/       # Clases de objetos del juego (Jugador, Cofres).
│   └── scenes/         # Escenas de Phaser (Carga de assets, Mapa del mundo).
├── services/           # Lógica de negocio y motores independientes.
│   ├── audioService.ts # Gestor central de audio para todo el juego.
│   ├── mathEngine.ts   # Generador inteligente de problemas matemáticos.
│   └── storageService.ts # Gestor de persistencia en LocalStorage.
├── store/              # Stores de Zustand (Estado global de partida y settings).
├── types/              # Definiciones y contratos de datos en TypeScript.
├── ui/                 # Interfaz de usuario React.
│   └── components/     # Modales, HUD, Pantalla de inicio, Menús.
├── App.tsx             # Componente raíz que orquesta Phaser y React.
└── main.tsx            # Punto de entrada de la aplicación.
```

---

### 3. Detalle de Componentes y Capas

#### A. Capa de Simulación (Phaser Canvas)
*   **`BootScene`**: Se encarga de la precarga de assets visuales (sprites, imágenes de fondo, partículas) y audios.
*   **`WorldScene`**: Representa el mapa donde interactúa el jugador. Dibuja el camino de nivel a nivel mediante la API de gráficos de Phaser, crea nubes flotantes animadas y estrellas fugaces en el fondo, y gestiona las colisiones del jugador con los cofres y el portal del Stage.
*   **`Player`**: Entidad física con movimiento top-down en 8 direcciones controlado por teclado (flechas/WASD) o mediante comandos de posicionamiento automático al resolver niveles.
*   **`Chest`**: Entidad interactiva con tres estados visuales: bloqueado, desbloqueado (disponible para jugar) y resuelto (cofre abierto).

#### B. Capa de Interfaz y Progresión (React + Zustand)
*   **`GameContainer`**: Aloja el canvas del motor Phaser y maneja el redimensionamiento automático.
*   **`HUD`**: Muestra en tiempo real las monedas, estrellas, el nivel actual y el botón de pausa.
*   **`StartScreen`**: Pantalla de título donde el usuario puede seleccionar la dificultad general (Básico, Intermedio, Experto) y comenzar o continuar su progreso.
*   **`ChallengeModal`**: Panel interactivo del reto matemático. Muestra la pregunta, renderiza objetos visuales si es un reto de conteo (adaptando dinámicamente el tamaño de los emojis para que quepan de forma estética) y procesa los clics en las respuestas con animaciones elásticas de GSAP.
*   **`LevelPreviewModal`**: Previsualización de un nivel antes de comenzar a jugar, indicando el tipo de operaciones matemáticas permitidas y la recompensa.

#### C. Capa de Servicios Centrales
*   **`MathEngine`**: Genera problemas de forma aleatoria estructurada. Adapta los rangos de números permitidos según el stage, nivel, dificultad de partida y el número de fallos acumulados en el reto actual.
*   **`AudioService`**: Abstracción sobre Howler para controlar la reproducción de música de ambiente y la activación de efectos (sfx). Cuenta con soporte para mute y ajuste de volumen dinámico.
*   **`StorageService`**: Lee y escribe de forma segura en el almacenamiento local del navegador (`localStorage`) para asegurar que el progreso del jugador no se pierda al cerrar o recargar la pestaña.

---

## 👩‍💻 Autor
**Angelie Marie Camarena Payano**  
Matrícula: **24-sisn-2-006**
