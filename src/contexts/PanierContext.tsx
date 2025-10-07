import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface ProduitPanier {
  id: number;
  nom: string;
  prix: number;
  image: string;
  entreprise: string;
  quantite: number;
}

interface PanierContextType {
  produits: ProduitPanier[];
  ajouter: (produit: ProduitPanier) => void;
  retirer: (id: number) => void;
  changerQuantite: (id: number, quantite: number) => void;
  vider: () => void;
}

const PanierContext = createContext<PanierContextType | undefined>(undefined);

export const usePanier = () => {
  const context = useContext(PanierContext);
  if (!context) {
    throw new Error('usePanier doit être utilisé dans un PanierProvider');
  }
  return context;
};

export const PanierProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [produits, setProduits] = useState<ProduitPanier[]>([]);

  const ajouter = (produit: ProduitPanier) => {
    setProduits(prev => {
      const existant = prev.find(p => p.id === produit.id);
      if (existant) {
        return prev.map(p =>
          p.id === produit.id ? { ...p, quantite: p.quantite + produit.quantite } : p
        );
      } else {
        return [...prev, produit];
      }
    });
  };

  const retirer = (id: number) => {
    setProduits(prev => prev.filter(p => p.id !== id));
  };

  const changerQuantite = (id: number, quantite: number) => {
    setProduits(prev =>
      prev.map(p =>
        p.id === id ? { ...p, quantite: quantite } : p
      )
    );
  };

  const vider = () => {
    setProduits([]);
  };

  return (
    <PanierContext.Provider value={{ produits, ajouter, retirer, changerQuantite, vider }}>
      {children}
    </PanierContext.Provider>
  );
};
