import React, { useState } from "react";
import {
  Home,
  Users,
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Store,
  LucideReceiptText,
  FileText
} from "lucide-react";
import "./../assets/css/Sidebar.css";


const Sidebar = ({ navigate }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activePage, setActivePage] = useState("home");

  const toggleSidebar = () => setCollapsed(!collapsed);

  const menuItems = [
    { icon: <Home />, label: "Home", page: "home" },
    { icon: <Users />, label: "Customers", page: "Customers" },
    { icon: <FileText />, label: "Bills", page: "Bills" },
    { icon: <Package />, label: "Items", page: "AddItem" },
    { icon: <ShoppingCart />, label: "Sale", page: "billing" },
    { icon: <BarChart3 />, label: "Reports", page: "reports" },
    { icon: <Settings />, label: "Settings", page: "Settings" },
    { icon: <LucideReceiptText />, label: "Bill Receipt", page: "BillReceipt" },
  ];

  return (
    <div className="sidebar-wrapper">
      <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Store size={20} />
            {!collapsed && <span>Pandian Store</span>}
          </div>
        </div>

        <ul className="menu">
          {menuItems.map((item, idx) => (
            <li
              key={idx}
              data-label={item.label}
              className={activePage === item.page ? "active" : ""}
              onClick={() => {
                setActivePage(item.page);
                navigate(item.page);
              }}
            >
              <span className="menu-icon">{item.icon}</span>
              <span className={`menu-label ${collapsed ? "hide" : ""}`}>
                {item.label}
              </span>
            </li>
          ))}
        </ul>


      </div>

      {/* Toggle button outside */}
      <button className="sidebar-close-button" onClick={toggleSidebar}>
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>
    </div>
  );
};

export default Sidebar;
