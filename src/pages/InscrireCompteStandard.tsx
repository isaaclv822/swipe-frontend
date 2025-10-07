import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import Logo from "../components/Logo";
import Button from "../components/Button";
import InputField from "../components/InputField";

import { registerStandard } from "../services/AuthService";
import { isValidEmail } from "../utils/Validators";

import "../styles/InscrireCompteStandard.css";

const InscrireCompteStandard: React.FC = () => {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [userName, setUsername] = useState("");
  const [password, setpassword] = useState("");
  const [email, setemail] = useState("");
  const [phoneNumber, setphoneNumber] = useState("");

  const navigate = useNavigate();

  const handleConfirm = async () => {
    if (
      !nom.trim() ||
      !prenom.trim() ||
      !userName.trim() ||
      !password.trim() ||
      !email.trim()
    ) {
      toast.error("Veuillez remplir tous les champs !");
      return;
    }

    if (!isValidEmail(email)) {
      toast.error("L'adresse email n'est pas valide !");
      return;
    }

    const success = await registerStandard({
      nom,
      prenom,
      userName,
      password,
      email,
      phoneNumber,
    });

    if (success) {
      toast.success("Inscription réussie !");
      navigate("/connecter");
    } else {
      toast.error("Erreur lors de l'inscription");
    }
  };

  return (
    <div className="inscrire-container">
      <header className="header-inscrire">
        <h1 className="h1-creer">SWIPE</h1>
        <div className="logo-container">
          <Logo className="logo" />
        </div>
      </header>

      <h2 className="h2-creer">Créer un compte</h2>
    <div className="form-fields-container">
      <InputField
        label="Nom*"
        type="text"
        value={nom}
        onChange={(e) => setNom(e.target.value)}
      />

      <InputField
        label="Prénom*"
        type="text"
        value={prenom}
        onChange={(e) => setPrenom(e.target.value)}
      />

      <InputField
        label="UserName*"
        type="text"
        value={userName}
        onChange={(e) => setUsername(e.target.value)}
      />

      <InputField
        label="Mot de passe*"
        type="password"
        value={password}
        onChange={(e) => setpassword(e.target.value)}
      />

      <InputField
        label="Adresse mail*"
        type="text"
        value={email}
        onChange={(e) => setemail(e.target.value)}
      />

      <InputField
        label="Numéro de téléphone"
        type="tel"
        value={phoneNumber}
        onChange={(e) => setphoneNumber(e.target.value)}
      />
    </div>
      <div className="button-confirmer">
        <Button onClick={handleConfirm}>Confirmer</Button>
      </div>

      <footer>
        Pour tout problème: vous pouvez nous contacter sur l'adresse mail : Swipe@esiea.fr
      </footer>
    </div>
  );
};

export default InscrireCompteStandard;
