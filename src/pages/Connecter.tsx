import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/AuthService';
import '../styles/Connecter.css';
import Logo from "../assets/Logo_equipe_swipe.png";
 
function Connecter() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const navigate = useNavigate();
 
  const handleConnexion = async (e: React.FormEvent) => {
    e.preventDefault();
    setErreur('');
 
    try {
      const success = await login(email, password);
      if (success) {
        navigate('/accueil');
      } else {
        setErreur('Email ou mot de passe incorrect.');
      }
    } catch (error) {
      setErreur('Erreur lors de la connexion.');
    }
  };
 
  return (
<div className="container-connecter">
      {/* Logo si nécessaire */}
<div className="logo-container-connecter">
  <img src={Logo} alt="Logo" className="logo-connecter" />
</div>
 
      <form onSubmit={handleConnexion} className="form-connecter">
<h2>Connexion</h2>
 
        {erreur && <p className="erreur-message">{erreur}</p>}
 
        <div>
<label>Email :</label>
<input
            type="email"
            placeholder="ex: email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
</div>
 
        <div>
<label>Mot de passe :</label>
<input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
</div>
 
        <button type="submit">Se connecter</button>
</form>
 
      {/* Optionnel : Footer */}
<footer>
<p>© {new Date().getFullYear()} Swipe. Tous droits réservés.</p>
</footer>
</div>
  );
}
 
export default Connecter;