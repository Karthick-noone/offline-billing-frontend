import React, { useEffect, useState } from "react";
import { ApiUrl } from "../utils/api/ApiUrl";
import { Search, X } from "lucide-react";
import "./../assets/css/TodaySalesReport.css";
import Flatpickr from "react-flatpickr";
import monthSelectPlugin from "flatpickr/dist/plugins/monthSelect";
const ITEMS_PER_PAGE = 10;

const SalesReport = () => {
  const [bills, setBills] = useState([]);
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState(""); // single date
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [filterMonth, setFilterMonth] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);



  // Fetch all bills
  useEffect(() => {
    fetch(`${ApiUrl}/api/bill-list/fetch-bill-details`)
      .then((res) => res.json())
      .then((data) => setBills(data))
      .catch((err) => console.error("❌ Error fetching bills:", err));
  }, []);

  // Helper to convert Date object to YYYY-MM-DD (local, not UTC)
  const formatDateLocal = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  };


  useEffect(() => {
    if (!bills.length) return;

    let filteredBills = [...bills];

    const getLocalDate = (dateString) => {
      const d = new Date(dateString);
      return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    };

    const todayTime = getLocalDate(new Date());

    // -------- Date Range Filter --------
    if (fromDate && toDate) {
      const fromTime = getLocalDate(fromDate);
      const toTime = getLocalDate(toDate);
      filteredBills = filteredBills.filter(bill => {
        const billTime = getLocalDate(bill.created_at);
        return billTime >= fromTime && billTime <= toTime;
      });
    }
    // -------- Single Date Filter --------
    else if (filterDate) {
      const filterTime = getLocalDate(filterDate);
      filteredBills = filteredBills.filter(bill => getLocalDate(bill.created_at) === filterTime);
    }
    // -------- Default: today filter --------
    else {
      filteredBills = filteredBills.filter(bill => getLocalDate(bill.created_at) === todayTime);
    }

    // -------- Month Filter --------
    if (filterMonth) {
      const month = filterMonth.getMonth();
      const year = filterMonth.getFullYear();
      filteredBills = filteredBills.filter(bill => {
        const b = new Date(bill.created_at);
        return b.getMonth() === month && b.getFullYear() === year;
      });
    }
// -------- Aggregate Items --------
// -------- Aggregate Items --------
const itemMap = {};
filteredBills.forEach(bill => {
  const billDate = new Date(bill.created_at);
  const formattedBillDate = billDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  bill.items.forEach(item => {
    const key = `${item.item_id}_${formattedBillDate}`; // separate key per date
    if (!itemMap[key]) {
      itemMap[key] = {
        item_name: item.name,
        qty: 0,
        amount: 0,
        unit: item.unit,
        category_name: item.category_name || "-",
        dates: [], // store all dates
      };
    }
    itemMap[key].qty += item.qty;
    itemMap[key].amount += item.total;
    itemMap[key].dates.push(formattedBillDate); 
  });
});

    setSales(Object.values(itemMap));
    setCurrentPage(1);
  }, [bills, filterDate, fromDate, toDate, filterMonth]);




  // Search filter
  const filteredSales = sales.filter(s =>
    s.item_name.toLowerCase().includes(search.toLowerCase()) ||
    s.category_name.toLowerCase().includes(search.toLowerCase())

  );

  // Pagination
  const totalPages = Math.ceil(filteredSales.length / ITEMS_PER_PAGE);
  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const todayStr = formatDateLocal(new Date());
  const fromStr = fromDate ? formatDateLocal(fromDate) : todayStr;
  const toStr = toDate ? formatDateLocal(toDate) : todayStr;

  // Format for display
  const formattedFrom = fromStr === todayStr ? "Today" : new Date(fromStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const formattedTo = toStr === todayStr ? "Today" : new Date(toStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });





  const clearSearch = () => setSearch("");


  return (
    <div className="report-container">
      <div className="report-header">
        <h3 className="sales-report-title">Sales Report  </h3>
        <div className="date-boxes">
          <div className="date-box">
            <label>From:</label>
            <span>{formattedFrom}</span>
          </div>
          <div className="date-box">
            <label>To:</label>
            <span>{formattedTo}</span>
          </div>
          <div className="sales-count">
            {sales.length} sales
          </div>
        </div>

        <div className="report-controls">
          <Flatpickr
            value={fromDate}
            onChange={([date]) => setFromDate(date)}
            options={{ dateFormat: "d M Y", maxDate: new Date() }}
            className="filter-input"
            placeholder="From Date"
          />

          <Flatpickr
            value={toDate}
            onChange={([date]) => setToDate(date)}
            options={{ dateFormat: "d M Y", minDate: fromDate || null, maxDate: new Date() }}
            className="filter-input"
            placeholder="To Date"
          />
          {/* Month Filter */}
          {/* <Flatpickr
            value={filterMonth}
            onChange={([date]) => setFilterMonth(date)}
            options={{
              dateFormat: "M Y",
              plugins: [new monthSelectPlugin({ shorthand: true, dateFormat: "M Y" })],
            }}
            className="filter-input"
            placeholder="Month"
          /> */}
          <div className="report-search-box-wrapper">
            <Search size={18} className="report-search-icon" />
            <input
              type="text"
              placeholder="Search item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-box"
            />

            {search && <X size={16} onClick={clearSearch} className="clear-icon" />}
          </div>
        </div>
      </div>

      <table className="report-table">
        <thead>
          <tr>
            <th>S.No</th>
            <th>Category</th>

            <th>Item Name</th>
            <th>Qty</th>
            <th>Amount</th>
            {/* <th>date</th> */}
          </tr>
        </thead>
        <tbody>
          {paginatedSales.length > 0 ? (
            paginatedSales.map((s, index) => (
              <tr key={index}>
                <td>{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}</td>
                <td>{s.category_name}</td>
                <td>{s.item_name}</td>
                <td>{s.qty} {s.unit}</td>
                <td>₹{s.amount}</td>
                {/* <td>{s.dates.join(", ")}</td> */}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="no-reports-data">
                No sales found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              className={currentPage === i + 1 ? "active" : ""}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default SalesReport;
