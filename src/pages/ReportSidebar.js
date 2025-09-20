import React, { useState } from "react";
import {
  BarChart3,
  ShoppingCart,
  Users,
  Package,
  Tag,
} from "lucide-react";
import "./../assets/css/ReportSidebar.css";

const ReportsSidebar = ({ navigate }) => {
  const [active, setActive] = useState("reports");

  const handleNavigate = (report) => {
    setActive(report);
    navigate(report);
  };

  return (
    <div className="reports-layout">
      {/* Sidebar */}
      <aside className="reports-sidebar">
        <div className="reports-sidebar-header">
          <h2 className="sidebar-title">Reports</h2>
        </div>
        <ul>
          <li
            className={active === "reports" ? "active" : ""}
            onClick={() => handleNavigate("reports")}
          >
            <BarChart3 size={18} className="reports-icon" />
            <span className="reports-labels">Sales Report</span>
          </li>
          <li
            className={active === "purchaseReports" ? "active" : ""}
            onClick={() => handleNavigate("purchaseReports")}
          >
            <ShoppingCart size={18} className="reports-icon" />
            <span className="reports-labels">Purchase Report</span>
          </li>
          <li
            className={active === "customerReports" ? "active" : ""}
            onClick={() => handleNavigate("customerReports")}
          >
            <Users size={18} className="reports-icon" />
            <span className="reports-labels">Customers Report</span>
          </li>
          <li
            className={active === "stockReports" ? "active" : ""}
            onClick={() => handleNavigate("stockReports")}
          >
            <Package size={18} className="reports-icon" />
            <span className="reports-labels">Stock Report</span>
          </li>
          <li
            className={active === "productReports" ? "active" : ""}
            onClick={() => handleNavigate("productReports")}
          >
            <Tag size={18} className="reports-icon" />
            <span className="reports-labels">Products Report</span>
          </li>
        </ul>
      </aside>
    </div>
  );
};

export default ReportsSidebar;
