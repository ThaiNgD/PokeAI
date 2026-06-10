import { useState } from "react";
import { SpinningCube } from "./components/3D/SpinningCube";

function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <SpinningCube />
    </main>
  );
}

export default App;
