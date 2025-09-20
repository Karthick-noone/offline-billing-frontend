import React, { useEffect, useState } from 'react';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import BillingPage from './pages/BillingPage';
// import Products from './pages/Products';
import Reports from './pages/Reports';
import CustomerReports from './pages/CustomerReports';
import PurchaseReports from './pages/PurchaseReports';
import StockReports from './pages/StockReports';
import ProductReports from './pages/ProductReports';
import AddItem from './pages/AddItem';
import AddCategory from './pages/AddCategory';
import AddUnits from './pages/AddUnits';
import Sidebar from './pages/Sidebar';
import ReportSidebar from './pages/ReportSidebar';
import Customers from './pages/Customers';
import Settings from './pages/Settings';
import BillReceipt from './pages/BillingReceipt';
import Bills from './pages/Bills';
// import Topbar from './pages/Topbar';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [currentBill, setCurrentBill] = useState([]);
  const [currentPage, setCurrentPage] = useState('billing'); 
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getProducts().then(setProducts);
    }
  }, []);

  const navigate = (page) => setCurrentPage(page);

  const handleLogin = (userData) => {
    setUser(userData);
    setCurrentPage('home');
  };

  // Pages that should show sidebar
  const showSidebar = currentPage !== 'billing' && currentPage !== 'login';

  return (
    <div className="app-container">
      {showSidebar ? (
        <div className="layout">
          <Sidebar navigate={navigate} />

          {(currentPage === 'reports' || currentPage === 'customerReports' || currentPage === 'purchaseReports'|| currentPage === 'stockReports'|| currentPage === 'productReports') && (
              <ReportSidebar navigate={navigate} />
            )}
          <div className="page-content">
            {currentPage === 'home' && <HomePage navigate={navigate} user={user} />}
            {/* {currentPage === 'products' && <Products products={products} setProducts={setProducts} navigate={navigate} />} */}
            {currentPage === 'reports' && <Reports bills={currentBill} navigate={navigate} />}
            {currentPage === 'customerReports' && <CustomerReports bills={currentBill} navigate={navigate} />}
            {currentPage === 'purchaseReports' && <PurchaseReports bills={currentBill} navigate={navigate} />}
            {currentPage === 'stockReports' && <StockReports bills={currentBill} navigate={navigate} />}
            {currentPage === 'productReports' && <ProductReports bills={currentBill} navigate={navigate} />}
            {currentPage === 'AddItem' && <AddItem bills={currentBill} navigate={navigate} />}
            {currentPage === 'AddCategory' && <AddCategory bills={currentBill} navigate={navigate} />}
            {currentPage === 'AddUnits' && <AddUnits bills={currentBill} navigate={navigate} />}
            {currentPage === 'Customers' && <Customers bills={currentBill} navigate={navigate} />}
            {currentPage === 'Settings' && <Settings bills={currentBill} navigate={navigate} />}
            {currentPage === 'BillReceipt' && <BillReceipt bills={currentBill} navigate={navigate} />}
            {currentPage === 'Bills' && <Bills bills={currentBill} navigate={navigate} />}
          </div>
        </div>
      ) : (
        <>
          {currentPage === 'login' && <Login navigate={navigate} onLogin={handleLogin} />}
          {currentPage === 'billing' && (
            <BillingPage
              products={products}
              currentBill={currentBill}
              setCurrentBill={setCurrentBill}
              navigate={navigate}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
