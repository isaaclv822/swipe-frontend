import React from "react";
import { usePanier } from "../contexts/PanierContext";
import "../styles/Panier.css";

const Panier: React.FC = () => {
  const { produits, changerQuantite, retirer } = usePanier();

  const total = produits.reduce((acc, p) => acc + p.prix * p.quantite, 0);
  const livraison = produits.length > 0 ? 2.5 : 0;
  const totalFinal = total + livraison;


  return (
    <div className="panier-container">
      <h1>🛒 Mon Panier</h1>

      {produits.length === 0 ? (
        <p>Votre panier est vide.</p>
      ) : (
        <div>
          {produits.map(p => (
            <div className="produit-panier" key={p.id}>
              <img src={p.image} alt={p.nom} width="80" />
              <div className="infos">
                <h3>{p.nom}</h3>
                <p>Entreprise : {p.entreprise}</p>
                <p>Prix unitaire : {p.prix} €</p>
                <div>
                  <button onClick={() => changerQuantite(p.id, Math.max(1, p.quantite - 1))}>−</button>
                  <span style={{ margin: "0 10px" }}>{p.quantite}</span>
                  <button onClick={() => changerQuantite(p.id, p.quantite + 1)}>+</button>
                </div>
              </div>
              <div>
                <p>Total : {p.prix * p.quantite} €</p>
                <button onClick={() => retirer(p.id)}>Supprimer</button>
              </div>
            </div>
          ))}

          <div className="panier-resume">
            <p>Sous-total : {total.toFixed(2)} €</p>
            <p>Livraison : {livraison} €</p>
            <h3>Total à payer : {totalFinal.toFixed(2)} €</h3>
            <button disabled={produits.length === 0}>Valider la commande</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Panier;
