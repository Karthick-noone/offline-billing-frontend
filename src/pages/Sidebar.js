import React, { useState } from "react";
import {
  Home,
  Users,
  Package,
  ShoppingCart,
  Settings,
  ChevronLeft,
  ChevronRight,
  Store,
  LucideReceiptText,
  CommandIcon,
  FileText,
  StoreIcon,
  BarChart2
} from "lucide-react";
import "./../assets/css/Sidebar.css";

const Sidebar = ({ navigate, storeName, activePage, setActivePage }) => {
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { icon: <Home />, label: "Home", page: "home" },
    { icon: <Users />, label: "Customers", page: "Customers" },
    { icon: <FileText />, label: "Sales Bill", page: "Bills" },
    {
      icon: <Package />,
      label: "Items",
      page: "AddItem",
      relatedPages: ["AddItem", "AddCategory", "AddUnits"], // group related pages
    },
    { icon: <StoreIcon />, label: "Store Details", page: "Settings" },
    { icon: <LucideReceiptText />, label: "Bill Receipt", page: "BillReceipt" },
    { icon: <BarChart2 />, label: "Sold Items", page: "TodaySalesReport" },
    { icon: <CommandIcon />, label: "Shortcuts", page: "ShortcutsPage" },

  ];


  const saleItem = { icon: <ShoppingCart />, label: "New Sale", page: "billing" };

  return (
    <div className="sidebar-wrapper">
      <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo">
            {/* <Store size={20} /> */}
            {!collapsed && <span className="animated-name">{storeName}</span>}
          </div>
        </div>

        {/* Menu */}
        <ul className="menu">
          {menuItems.map((item, idx) => (
            <li
              key={idx}
              data-label={item.label}
              className={
                item.relatedPages
                  ? item.relatedPages.includes(activePage)
                    ? "active"
                    : ""
                  : activePage === item.page
                    ? "active"
                    : ""
              }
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


        <div className="sidebar-footer">
          <li
            data-label={saleItem.label}
            className={`sale-menu ${activePage === saleItem.page ? "active" : ""}`}
            onClick={() => {
              setActivePage(saleItem.page);
              navigate(saleItem.page);
            }}
          >
            <div className="menu-start">
              <span className="menu-icon">{saleItem.icon}</span>
              <span className={`menu-label ${collapsed ? "hide" : ""}`}>
                {saleItem.label}
              </span>
            </div>

            {!collapsed && (
              <span className="chevron-icon">
                <ChevronRight size={18} />
              </span>
            )}
          </li>
        </div>

      </div>

      {/* Toggle Button */}
      <button className="sidebar-close-button" onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>
    </div>
  );
};


export default Sidebar; 