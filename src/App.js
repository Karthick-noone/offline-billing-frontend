import React, { useEffect, useState, useRef } from "react";
import HomePage from "./pages/HomePage";
import Login from "./pages/Login";
import BillingPage from "./pages/BillingPage";
import Reports from "./pages/Reports";
import CustomerReports from "./pages/CustomerReports";
import PurchaseReports from "./pages/PurchaseReports";
import StockReports from "./pages/StockReports";
import ProductReports from "./pages/ProductReports";
import AddItem from "./pages/AddItem";
import AddCategory from "./pages/AddCategory";
import AddUnits from "./pages/AddUnits";
import Sidebar from "./pages/Sidebar";
import ReportSidebar from "./pages/ReportSidebar";
import Customers from "./pages/Customers";
import Settings from "./pages/Settings";
import BillReceipt from "./pages/BillingReceipt";
import Bills from "./pages/Bills";
import ShortcutsPage from "./pages/ShortcutsPage";
import TodaySalesReport from "./pages/TodaySalesReport";
import { ApiUrl } from "./utils/api/ApiUrl";
import "./App.css";

function App() {
  // const [products, setProducts] = useState([]);
  const [currentBill, setCurrentBill] = useState([]);
  const [currentPage, setCurrentPage] = useState("billing");
  const [user, setUser] = useState(null);
  const [showLoginOverlay, setShowLoginOverlay] = useState(false);
  const [billingKey, setBillingKey] = useState(0); // force remount
  const billingRef = useRef(null);
  const [activePage, setActivePage] = useState("home");


  const [storeName, setStoreName] = useState(""); // moved to App

  useEffect(() => {
    let attempts = 0;

    const fetchStore = () => {
      fetch(`${ApiUrl}/api/store/fetch-store-details`)
        .then((res) => res.json())
        .then((data) => {
          console.log("Backend response:", data);
          if (data.length > 0) setStoreName(data[0].store_name);
        })
        .catch((err) => {
          if (attempts < 5) {
            attempts++;
            console.log("Backend not reachable, retrying...", attempts);
            setTimeout(fetchStore, 1000); // retry after 1s
          } else {
            console.error("Failed to connect to backend:", err.message);
          }
        });
    };

    fetchStore();
  }, []);



  const handleStoreNameUpdate = (newName) => {
    setStoreName(newName); // update store name globally
  };

  // useEffect(() => {
  //   if (window.electronAPI) {
  //     window.electronAPI.getProducts().then(setProducts);
  //   }
  // }, []);

  const navigate = (page) => {
    if (page === "home" && !user) {
      setShowLoginOverlay(true); // always show login first
      return;
    }
    setCurrentPage(page);
    setActivePage(page);
    if (page === "billing") {
      // force remount to refresh
      setBillingKey(prev => prev + 1);

      // focus the name input after a short delay
      setTimeout(() => billingRef.current?.focusItemInput(), 50);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setShowLoginOverlay(false); // close overlay
    setCurrentPage("home"); // navigate to Home
  };


  const handleCloseLogin = () => {
    setShowLoginOverlay(false);
    setTimeout(() => billingRef.current?.focusItemInput(), 50);

  };

  const showSidebar = user && currentPage !== "billing";

  return (
    <div className="app-container">
      {/* Billing page always visible in background */}
      {currentPage === "billing" && (
        <BillingPage
          key={billingKey} // force remount
          ref={billingRef}
          currentBill={currentBill}
          setCurrentBill={setCurrentBill}
          navigate={navigate}
          showBillingShortcuts={true}   // only active on billing page
          blurBackground={showLoginOverlay}
          showReceiptToggle={true}
          openLogin={() => setShowLoginOverlay(true)}
        />
      )}

      {/* Dashboard pages */}
      {user && currentPage !== "billing" && (
        <div className="layout">
          {showSidebar && <Sidebar showBillingShortcuts={false} navigate={navigate} storeName={storeName} activePage={activePage}
            setActivePage={setActivePage} />}
          {(currentPage === "reports" ||
            currentPage === "customerReports" ||
            currentPage === "purchaseReports" ||
            currentPage === "stockReports" ||
            currentPage === "productReports") && <ReportSidebar navigate={navigate} />}

          <div className="page-content">
            {currentPage === "home" && <HomePage navigate={(page) => {
              navigate(page);
              setActivePage(page);
            }} user={user} />}
            {currentPage === "reports" && <Reports showBillingShortcuts={false} bills={currentBill} navigate={navigate} />}
            {currentPage === "customerReports" && <CustomerReports bills={currentBill} navigate={navigate} />}
            {currentPage === "purchaseReports" && <PurchaseReports bills={currentBill} navigate={navigate} />}
            {currentPage === "stockReports" && <StockReports bills={currentBill} navigate={navigate} />}
            {currentPage === "productReports" && <ProductReports bills={currentBill} navigate={navigate} />}
            {currentPage === "AddItem" && <AddItem bills={currentBill} navigate={navigate} />}
            {currentPage === "AddCategory" && <AddCategory bills={currentBill} navigate={navigate} />}
            {currentPage === "AddUnits" && <AddUnits bills={currentBill} navigate={navigate} />}
            {currentPage === "Customers" && <Customers bills={currentBill} navigate={navigate} />}
            {currentPage === "ShortcutsPage" && <ShortcutsPage bills={currentBill} navigate={navigate} />}
            {currentPage === "Settings" && <Settings bills={currentBill} navigate={navigate} />}
            {currentPage === "TodaySalesReport" && <TodaySalesReport bills={currentBill} navigate={navigate} />}
            {currentPage === "BillReceipt" && <BillReceipt bills={currentBill} navigate={navigate} onStoreNameUpdate={handleStoreNameUpdate} // <-- pass updater
            />}
            {currentPage === "Bills" && <Bills bills={currentBill} navigate={navigate}
              showReceiptToggle={currentPage === "Bills"}

            />}
          </div>
        </div>
      )}

      {/* Login overlay */}
      {showLoginOverlay && (
        <Login onLogin={handleLogin} onClose={handleCloseLogin} />
      )}
    </div>
  );
}

export default App;
