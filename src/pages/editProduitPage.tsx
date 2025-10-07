import ProduitEditForm from "../components/editProductForm";

const EditProduitPage = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h1 className="text-xl font-bold text-center mb-6">Modifier un produit</h1>
      <ProduitEditForm />
    </div>
  );
};

export default EditProduitPage;
