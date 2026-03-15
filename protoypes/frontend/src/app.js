import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';


const Home = () => (
  <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
    <h1>Painel de Protótipos</h1>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginTop: '30px' }}>
      <div>
        <h3>Edu</h3>
        <ul>
          <li><Link to="/edu/p1">Protótipo 1</Link></li>
          <li><Link to="/edu/p2">Protótipo 2</Link></li>
          <li><Link to="/edu/p3">Protótipo 3</Link></li>
        </ul>
      </div>

      <div>
        <h3>Berna</h3>
        <ul>
          <li><Link to="/berna/p1">Protótipo 1</Link></li>
          <li><Link to="/berna/p2">Protótipo 2</Link></li>
          <li><Link to="/berna/p3">Protótipo 3</Link></li>
        </ul>
      </div>

      <div>
        <h3>jonny</h3>
        <ul>
          <li><Link to="/jonny/p1">Protótipo 1</Link></li>
          <li><Link to="/jonny/p2">Protótipo 2</Link></li>
          <li><Link to="/jonny/p3">Protótipo 3</Link></li>
        </ul>
      </div>

      <div>
        <h3>tomasio</h3>
        <ul>
          <li><Link to="/tomasio/p1">Protótipo 1</Link></li>
          <li><Link to="/tomasio/p2">Protótipo 2</Link></li>
          <li><Link to="/tomasio/p3">Protótipo 3</Link></li>
        </ul>
      </div>
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* Rota Principal */}
        <Route path="/" element={<Home />} />

        {/* Rotas do Edu */}
        <Route path="/edu/p1" element={<div>Conteúdo do Protótipo 1 do Edu</div>} />
        {/* Quando tiverem os componentes prontos, troquem o <div> acima por: <Prototipo1Edu /> */}
        
        {/* Rotas dos outros alunos... (repetir o padrão) */}
        <Route path="/aluno2/p1" element={<div>Protótipo 1 do Aluno 2</div>} />
      </Routes>
    </Router>
  );
}

export default App;