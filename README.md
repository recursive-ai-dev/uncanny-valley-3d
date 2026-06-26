# Overgrowth at Marrowby

A 3D horror exploration game built with React 19, TypeScript, Three.js, and Vite. Experience the eerie atmosphere of an overgrown, abandoned facility where nature has reclaimed what was once human territory.

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **3D Rendering**: Three.js
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Animation**: Tweakpane (for debugging UI)

## Features

- **Immersive 3D Environment**: Explore a detailed, atmospheric world
- **Dynamic Collision**: Precise collision detection with improved algorithms
- **Optimized Performance**: Chunked loading and efficient rendering
- **Responsive UI**: Clean HUD, loading screens, and error boundaries
- **Environmental Storytelling**: Discover the lore through environmental details

## Getting Started

### Prerequisites

- Node.js 20+ recommended
- npm 10+ or yarn 1.22+

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/uncanny-valley-3d.git
cd uncanny-valley-3d

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view it in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
uncanny-valley-3d/
├── src/
│   ├── App.tsx           # Main application component
│   ├── main.tsx          # Application entry point
│   ├── components/
│   │   └── UI/           # User interface components
│   │       ├── HUD.tsx
│   │       ├── LoadingScreen.tsx
│   │       ├── StartScreen.tsx
│   │       ├── Messages.tsx
│   │       └── ErrorBoundary.tsx
│   ├── types/
│   │   └── game.ts       # TypeScript type definitions
│   └── utils/
│       ├── collision.ts  # Collision detection utilities
│       ├── objects.ts    # 3D object factories
│       └── cn.ts         # Class name merging utility
├── package.json
├── vite.config.ts
├── tsconfig.json
└── tailwind.config.js
```

## Game Controls

| Key | Action |
|-----|--------|
| W | Move Forward |
| A | Move Left |
| S | Move Backward |
| D | Move Right |
| Mouse | Look Around |
| Space | Jump |
| Shift | Run |
| E | Interact |
| Esc | Pause Menu |

## Configuration

### Vite Configuration

The project uses Vite with the following plugins:
- `@vitejs/plugin-react` - React support
- `@tailwindcss/vite` - Tailwind CSS support
- `vite-plugin-singlefile` - Single file output for production

### Tailwind CSS

Tailwind CSS v4 is configured for utility-first styling. All styling is done through inline classes.

## Performance Optimizations

- **Chunked Loading**: Large assets and components are loaded in chunks
- **Collision Detection**: Optimized bounding box and sphere collision algorithms
- **Object Pooling**: Efficient 3D object management and cleanup
- **Memory Management**: Proper disposal of Three.js resources

## Development Notes

### Adding New 3D Objects

1. Create a new factory function in `src/utils/objects.ts`
2. Import and use it in your component or scene
3. Remember to dispose of resources in cleanup functions

### Collision System

The collision system uses:
- AABB (Axis-Aligned Bounding Box) for static objects
- Sphere collision for dynamic objects
- Raycasting for interaction detection

### UI Components

All UI components are located in `src/components/UI/` and use React 19's concurrent features for smooth rendering.

## License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgments

- Three.js for 3D rendering capabilities
- React for component-based UI
- Vite for lightning-fast builds
- Tailwind CSS for rapid styling
