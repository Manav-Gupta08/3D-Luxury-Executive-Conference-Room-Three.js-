#  Luxury Executive Conference Room (Three.js)

A high-end, interactive 3D architectural visualization of a luxury executive suite built using **Three.js**. This project demonstrates realistic interior lighting, dynamic materials, and interactive environment controls.


##  Features

- **Dynamic Lighting System**: 
  - Toggleable ceiling point lights with emissive "bulb" effects.
  - Interactive wall lighting.
  - A "Cove Lighting" system that simulates recessed ceiling LEDs.
- **Interactive Environment**:
  - **Animated Curtains**: Smoothly slide curtains open and closed using linear interpolation (lerp).
  - **Daylight Simulation**: Opening the curtains triggers a `RectAreaLight` and adjusts the ambient light to simulate natural sunlight.
  - **Interactive Screen**: Toggle the conference screen on and off.
- **High-Fidelity Materials**:
  - **Procedural Textures**: Custom JavaScript functions to generate noise-based wall linen, wood grain floors, and carpet textures on the fly.
  - **Real-time Reflections**: A mirrored floor implementation using `THREE.Reflector` for a polished, luxury look.
  - **Physical Properties**: Use of `MeshStandardMaterial` with roughness and metalness maps.
- **Interactivity**:
  - **Object Manipulation**: Use `DragControls` to move mugs and notes across the conference table.
  - **Camera Control**: Full 360° exploration using `OrbitControls`.

##  Tech Stack

- **Language**: JavaScript (ES6+)
- **3D Library**: [Three.js](https://threejs.org/)
- **Styling**: CSS3 (Glassmorphism UI)
- **Hosting**: GitHub Pages (recommended)

##  Getting Started

Because this project uses **JavaScript Modules**, it cannot be run by simply opening the `.html` file in a browser. It requires a local server.

### Option 1: Using VS Code (Recommended)
1. Clone this repository.
2. Install the **Live Server** extension in VS Code.
3. Right-click `index.html` and select **"Open with Live Server"**.

### Option 2: Using Python
If you have Python installed, run this in your project folder:
```bash
python -m http.server 8000