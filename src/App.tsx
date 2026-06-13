import { useState } from "react";
import { GengarViewer } from "./components/3D/GengarViewer";

function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      {/* <SpinningCube /> */}
      <GengarViewer />
    </main>
  );
}

export default App;
