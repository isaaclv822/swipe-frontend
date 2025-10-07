import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Context
import { PanierProvider } from './contexts/PanierContext'; // 👈 IMPORT ici

// Pages Auth
import Connecter from './pages/Connecter';
import InscrireCompteStandard from './pages/InscrireCompteStandard';
import InscrireEntreprise from './pages/InscrireEntreprise';

// Pages Fonctionnalités
import AjouterPublication from './pages/AjouterPublication';
import CameraCapture from './pages/CameraCapture';
import VideoScrollViewer from './components/VideoScrollViewer'; 

// Notifications
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import ProductListPage from './pages/productListPage';
import AjouterProduitPage from './pages/ajouterProduitPage';
import EditProduitPage from './pages/editProduitPage';
import Panier from './pages/Panier';

function App() {
  return (
    <PanierProvider> {/* ✅ AJOUT ici */}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/connecter" />} />
          <Route path="/connecter" element={<Connecter />} />
          <Route path="/inscrire" element={<InscrireCompteStandard />} />
          <Route path="/inscrireEntreprise" element={<InscrireEntreprise />} />

          <Route path="/accueil" element={<VideoScrollViewer />} />
          <Route path="/ajouter" element={<AjouterPublication />} />
          <Route path="/camera" element={<CameraCapture />} />

          <Route path="/produits" element={<ProductListPage />} />
          <Route path="/produits/ajouter" element={<AjouterProduitPage />} />
          <Route path="/produits/modifier/:id" element={<EditProduitPage />} />
          <Route path="/panier" element={<Panier />} />
        </Routes>
      </BrowserRouter>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </PanierProvider>
  );
}

export default App;
