# Arquitectura Técnica - Sudoku Premium

Este documento detalla la estructura interna y el flujo de datos de la aplicación Sudoku Premium.

## 🏗️ Estructura de Componentes (Clases JS)

La aplicación sigue un enfoque modular basado en clases y objetos literales para separar responsabilidades:

### 1. `Sudoku` (`js/sudoku.js`)
El motor central del juego.
- **Generación**: Utiliza algoritmos de backtracking para crear tableros completos y luego elimina números garantizando una **solución única**.
- **Validación**: Métodos `isValid` y `countSolutions` para asegurar la integridad de las reglas del Sudoku.
- **Estado**: Mantiene el estado actual (`board`), el inicial (`initialBoard`) y la solución completa (`solution`).

### 2. `Timer` (`js/timer.js`)
Gestor de tiempo de alta precisión.
- Controla el tiempo transcurrido utilizando `Date.now()` para evitar deriva térmica del navegador.
- Proporciona formateo listo para la interfaz (MM:SS).

### 3. `Storage` (`js/storage.js`)
Capa de abstracción para la persistencia.
- Maneja la serialización/deserialización de estados de juego y estadísticas en `localStorage`.
- Implementa validaciones robustas para prevenir fallos por datos corruptos.

### 4. `app` (`js/app.js`)
Controlador principal de la aplicación (Mediador).
- **Control de UI**: Maneja eventos del DOM, renderizado del tablero y transiciones de modales.
- **Lógica de Juego**: Gestiona la entrada de números, el historial de movimientos (Undo) y el sistema de errores.
- **Autocompletado**: Implementa una búsqueda recursiva de posiciones obligatorias para números 1-9.

## 🌊 Flujo de Datos

1. **Inicialización**: `app.init()` carga estadísticas, tema y el juego guardado (o genera uno nuevo).
2. **Ciclo de Juego**:
   - Usuario interactúa -> `handleNumberInput` -> Valida contra reglas -> Actualiza `Sudoku.board` -> Lanza `checkAndAutocomplete`.
   - `renderBoard` y `updateProgressBar` refrescan la vista.
3. **Persistencia**: Tras cada movimiento válido o cambio de estado, `saveGame()` actualiza el almacenamiento local.
4. **Finalización**: Se activan disparadores de victoria/derrota, se actualizan estadísticas persistentes y se muestran los modales premium.

## 🎨 Tokenización de Diseño (CSS)

El sistema utiliza variables CSS para garantizar consistencia entre temas:
- `--primary-color`: Acción (Azul vibrante).
- `--card-bg`: Fondo de tarjetas con `backdrop-filter`.
- `--border-color`: Bordes sutiles para el efecto cristal.
- `--text-color` / `--text-dim`: Jerarquía tipográfica.

---
© 2026 Sudoku Premium Engine.
