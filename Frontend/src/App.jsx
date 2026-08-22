// App.jsx
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Summary from "./files/Summary/Summary.jsx";
import MCQ from "./files/mcq/mcq.jsx";
import Lang from "./files/language converter/Lang.jsx";
import EntranceMCQ from "./files/entrancemcq/EntranceMCQ.jsx";

function App() {
  return (
    <BrowserRouter>
      <header className="app-header">
        <NavLink to="/" className="brand-mark">StudySpace</NavLink>
        <nav className="tool-navigation" aria-label="Study tools">
          <NavLink to="/" end className={({ isActive }) => isActive ? "tool-link active" : "tool-link"}>
            MCQ
          </NavLink>
          <NavLink to="/language-convert" className="tool-link">
            Language Convert
          </NavLink>
          <NavLink to="/summary" className={({ isActive }) => isActive ? "tool-link active" : "tool-link"}>
            Summary
          </NavLink>
          <NavLink to="/entrance-mcq" className="tool-link">
          EnranceMCQ
          </NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<MCQ />} />
        <Route path="/summary" element={<Summary />} />
        <Route path="/language-convert" element={<Lang />} />
        <Route path="/entrance-mcq" element={<EntranceMCQ />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;