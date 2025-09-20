import { useState } from "react";
import {
  FileText,
  Download,
  Filter,
  DollarSign,
  TrendingUp,
  Package,
//   HomeIcon,
  BarChart2,
  CalendarDays,
} from "lucide-react";
import "./../assets/css/Reports.css";

const Reports = ({ bills, navigate }) => {
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [customerFilter, setCustomerFilter] = useState("");

  const filteredBills = bills.filter((bill) => {
    let matchesDate = true;
    let matchesCustomer = true;

    if (dateRange.startDate && dateRange.endDate) {
      const billDate = new Date(bill.date);
      const startDate = new Date(dateRange.startDate);
      const endDate = new Date(dateRange.endDate);
      matchesDate = billDate >= startDate && billDate <= endDate;
    }

    if (customerFilter) {
      matchesCustomer = bill.customerName
        .toLowerCase()
        .includes(customerFilter.toLowerCase());
    }

    return matchesDate && matchesCustomer;
  });

  // Calculations
  const totalRevenue = filteredBills.reduce(
    (sum, bill) => sum + (bill.grandTotal || 0),
    0
  );
  const totalTransactions = filteredBills.length;
  const averageTransaction =
    totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
  const totalTax = filteredBills.reduce(
    (sum, bill) => sum + (bill.tax || 0),
    0
  );

  // Fake monthly / daily data
  const todaySales = totalRevenue * 0.25;
  const monthlyRevenue = totalRevenue;
  const estimatedProfit = totalRevenue * 0.2;

  // Most sold products
  const productSales = new Map();
  filteredBills.forEach((bill) => {
    bill.items.forEach((item) => {
      const existing = productSales.get(item.product.name) || {
        quantity: 0,
        revenue: 0,
      };
      productSales.set(item.product.name, {
        quantity: existing.quantity + item.quantity,
        revenue:
          existing.revenue + item.quantity * (item.product.salePrice || 0),
      });
    });
  });
  const topProducts = Array.from(productSales.entries())
    .sort((a, b) => b[1].quantity - a[1].quantity)
    .slice(0, 5);

  // Export CSV
  const exportToCSV = () => {
    const headers = [
      "Bill ID",
      "Date",
      "Customer",
      "Items",
      "Subtotal",
      "Tax",
      "Total",
    ];
    const csvData = filteredBills.map((bill) => [
      bill.id,
      bill.date,
      bill.customerName,
      bill.items.length,
      (bill.total || 0).toFixed(2),
      (bill.tax || 0).toFixed(2),
      (bill.grandTotal || 0).toFixed(2),
    ]);
    const csvContent = [headers, ...csvData]
      .map((row) => row.map((f) => `"${f}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-report-${new Date()
      .toISOString()
      .split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="report-container">
      {/* Header */}
      <div className="report-topbar">

        <h1>Business Reports</h1>
        <button className="export-btn" onClick={exportToCSV}>
          <Download className="icon" />
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div>
            <p>Today’s Sales</p>
            <h2>${todaySales.toFixed(2)}</h2>
          </div>
          <CalendarDays className="icon-primary" />
        </div>
        <div className="summary-card">
          <div>
            <p>Total Revenue</p>
            <h2>${monthlyRevenue.toFixed(2)}</h2>
          </div>
          <DollarSign className="icon-success" />
        </div>
        <div className="summary-card">
          <div>
            <p>Profit Estimate</p>
            <h2>${estimatedProfit.toFixed(2)}</h2>
          </div>
          <TrendingUp className="icon-warning" />
        </div>
        <div className="summary-card">
          <div>
            <p>Transactions</p>
            <h2>{totalTransactions}</h2>
          </div>
          <FileText className="icon-info" />
        </div>
        <div className="summary-card">
          <div>
            <p>Avg. Transaction</p>
            <h2>${averageTransaction.toFixed(2)}</h2>
          </div>
          <BarChart2 className="icon-primary" />
        </div>
        <div className="summary-card">
          <div>
            <p>Tax Collected</p>
            <h2>${totalTax.toFixed(2)}</h2>
          </div>
          <Package className="icon-danger" />
        </div>
      </div>

      {/* Report Content */}
      <div className="report-grid">
        {/* Left Section */}
        <div className="left-section">
          {/* Filters */}
          <div className="filter-card">
            <h3>
              <Filter size={18} /> Filters
            </h3>
            <div className="filter-grid">
              <div>
                <label>Start Date</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, startDate: e.target.value })
                  }
                />
              </div>
              <div>
                <label>End Date</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, endDate: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Customer</label>
                <input
                  type="text"
                  placeholder="Search customer..."
                  value={customerFilter}
                  onChange={(e) => setCustomerFilter(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div className="bills-card">
            <h3>
              <FileText size={18} /> Transactions ({filteredBills.length})
            </h3>
            {filteredBills.length > 0 ? (
              filteredBills.map((bill) => (
                <div key={bill.id} className="bill-item">
                  <div className="bill-header">
                    <div className="bill-info">
                      <FileText className="icon-primary" />
                      <div>
                        <p>Bill #{bill.id}</p>
                        <p>{bill.customerName}</p>
                        <small>{bill.date}</small>
                      </div>
                    </div>
                    <div className="bill-total">
                      ${bill.grandTotal.toFixed(2)}
                    </div>
                  </div>
                  <div className="bill-items">
                    {bill.items.map((item, idx) => (
                      <div key={idx} className="bill-item-row">
                        <span>
                          {item.quantity}x {item.product.name}
                        </span>
                        <span>
                          ${(item.quantity * item.product.salePrice).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className="no-data">No transactions found</p>
            )}
          </div>
        </div>

        {/* Right Section */}
        <div className="right-section">
          <div className="top-products-card">
            <h3>
              <Package size={18} /> Top Products
            </h3>
            {topProducts.length > 0 ? (
              topProducts.map(([name, data], idx) => (
                <div key={name} className="top-product-item">
                  <span className="rank">#{idx + 1}</span>
                  <span>
                    {name} ({data.quantity} sold) - ${data.revenue.toFixed(2)}
                  </span>
                </div>
              ))
            ) : (
              <p className="no-data">No product data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
