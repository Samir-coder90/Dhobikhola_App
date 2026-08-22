// App.jsx
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Summary from "./files/Summary/Summary.jsx";
import MCQ from "./files/mcq/mcq.jsx";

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
          <NavLink to="/grammar-correction" className="tool-link">
            Grammar Correction
          </NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<MCQ />} />
        <Route path="/summary" element={<Summary />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;