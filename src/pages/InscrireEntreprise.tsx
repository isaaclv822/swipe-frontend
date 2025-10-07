import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import Logo from "../components/Logo";
import InputField from "../components/InputField";
import Button from "../components/Button";


import { registerEntreprise } from "../services/AuthService";

import "../styles/InscrireEntreprise.css";

const statutJuridiques = [
  { label: "SARL - Société à Responsabilité Limitée", value: "SARL" },
  { label: "SAS - Société par Actions Simplifiée", value: "SAS" },
  { label: "SA - Société Anonyme", value: "SA" },
  { label: "EURL - Entreprise Unipersonnelle à Responsabilité Limitée", value: "EURL" },
  { label: "Auto-entrepreneur", value: "AUTO" },
  { label: "SNC - Société en Nom Collectif", value: "SNC" },
];

const InscrireEntreprise: React.FC = () => {
  const [nom, setNom] = useState("");
  const [siret, setSiret] = useState("");
  const [statutJuridique, setStatutJuridique] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!nom.trim() || !siret.trim() || !statutJuridique.trim()) {
      toast.error("Veuillez remplir tous les champs obligatoires !");
      return;
    }

    if (!/^\d{14}$/.test(siret)) {
      toast.error("Le numéro SIRET doit contenir exactement 14 chiffres.");
      return;
    }

    const success = await registerEntreprise({ nom, siret, statutJuridique });

    if (success) {
      toast.success("Inscription entreprise réussie !");
      navigate("/connecter");
    } else {
      toast.error("Erreur lors de l'inscription.");
    }
  };

  return (
    <>
      <header className="header-inscrire">
        <h1>SWIPE</h1>
        <div className="logo-container">
          <Logo className="logo" />
        </div>
      </header>

      <h2>Créer un compte d'entreprise</h2>

      <div className="form-inscrire-entreprise">
        <InputField
          label="Nom*"
          type="text"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
        />

        <InputField
          label="Siret*"
          type="text"
          value={siret}
          onChange={(e) => setSiret(e.target.value)}
        />

        <div className="select-group">
          <label htmlFor="statut">Statut juridique*:</label>
          <select
            id="statut"
            value={statutJuridique}
            onChange={(e) => setStatutJuridique(e.target.value)}
          >
            <option value="">-- Sélectionner --</option>
            {statutJuridiques.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="button-inscrireEntreprise">
          <Button onClick={handleSubmit}>Inscrire un entreprise</Button>
        </div>
      </div>

      <footer>
        Pour tout problème: vous pouvez nous contacter sur l'adresse mail : Swipe@esiea.fr
      </footer>
    </>
  );
};

export default InscrireEntreprise;
