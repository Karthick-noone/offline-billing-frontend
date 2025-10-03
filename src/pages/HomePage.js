import React, { useEffect, useState } from 'react';
import './../assets/css/Homepage.css';
import {
  ShoppingCart,
  Package,
  FileBarChart,
  Store,
  Users,
  DollarSign,
  Clock,
  PackageCheck,
  Settings,
  FileText,
  CommandIcon
} from 'lucide-react';
import { Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { ApiUrl } from '../utils/api/ApiUrl';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const HomePage = ({ navigate, activePage, setActivePage }) => {
  const [storeName, setStoreName] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [phone, setPhone] = useState('');
  const [bills, setBills] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);

  // ---------------- Fetch Data ----------------
  useEffect(() => {
    console.log("Fetching store details...");
    fetch(`${ApiUrl}/api/store/fetch-store-details`)
      .then(res => res.json())
      .then(data => {
        console.log("Store details:", data);
        if (data.length > 0) {
          const store = data[0];
          setStoreName(store.store_name);
          setStoreAddress(store.store_address);
          setGstin(store.gstin);
          setPhone(store.phone);
        }
      })
      .catch(err => console.error("Error fetching store details:", err));
  }, []);

  useEffect(() => {
    console.log("Fetching bills...");
    fetch(`${ApiUrl}/api/bill-list/fetch-bill-details`)
      .then(res => res.json())
      .then(data => {
        console.log("Bills fetched:", data);
        setBills(data);
      })
      .catch(err => console.error("Error fetching bills:", err));
  }, []);

  useEffect(() => {
    console.log("Fetching customers...");
    fetch(`${ApiUrl}/api/customers/fetch-customers`)
      .then(res => res.json())
      .then(data => {
        console.log("Customers fetched:", data);
        setCustomers(data);
      })
      .catch(err => console.error("Error fetching customers:", err));
  }, []);

  useEffect(() => {
    console.log("Fetching items...");
    fetch(`${ApiUrl}/api/items/fetch-items`)
      .then(res => res.json())
      .then(data => {
        console.log("Items fetched:", data);
        setItems(data);
      })
      .catch(err => console.error("Error fetching items:", err));
  }, []);

  // ---------------- Stats ----------------
  const today = new Date().toISOString().split("T")[0];
  const todaySales = bills
    .filter(b => b.created_at && b.created_at.startsWith(today))
    .reduce((sum, b) => sum + Number(b.net_amount), 0);

    // Total Sales This Month
const monthStart = new Date();
monthStart.setDate(1);
const monthStartISO = monthStart.toISOString().split("T")[0];

const monthSales = bills
  .filter(b => b.created_at && b.created_at >= monthStartISO)
  .reduce((sum, b) => sum + Number(b.net_amount), 0);


  const pendingBills = bills.filter(b => b.status && b.status === 'pending').length;

  const statsCards = [
    { title: 'Today Sales', value: `₹${todaySales}`, icon: DollarSign, bgColor: '#dcfce7', iconColor: '#15803d' },
    { title: 'Total Customers', value: customers.length, icon: Users, bgColor: '#e0f2ff', iconColor: '#1d4ed8' },
    { title: 'Products in Stock', value: items.length, icon: PackageCheck, bgColor: '#ede9fe', iconColor: '#7c3aed' },
  { title: 'This Month Sales', value: `₹${monthSales}`, icon: Clock, bgColor: '#fff7ed', iconColor: '#ea580c' }
  ];

  const actionCards = [
    { title: 'Quick Billing', description: 'Start billing customers', icon: ShoppingCart, page: 'billing', bgColor: '#dcfce7', iconColor: '#15803d' },
    { title: 'Manage Products', description: 'View and manage inventory', icon: Package, page: 'AddItem', bgColor: '#ede9fe', iconColor: '#7c3aed' },
    { title: 'View Bills', description: 'Access analytics', icon: FileText, page: 'Bills', bgColor: '#fff7ed', iconColor: '#ea580c' },
    { title: 'Shortcuts', description: 'Find out shortcuts', icon: CommandIcon, page: 'ShortcutsPage', bgColor: '#e0f2ff', iconColor: '#1d4ed8' }
  ];


  // ---------------- Charts ----------------
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const salesData = last7Days.map(day =>
    bills
      .filter(b => b.created_at && b.created_at.startsWith(day))
      .reduce((sum, b) => sum + Number(b.net_amount), 0)
  );

  const dailySalesChart = {
    labels: last7Days.map(d => new Date(d).toLocaleDateString()),
    datasets: [
      {
        label: 'Daily Sales',
        data: salesData,
        borderColor: '#1d4ed8',
        backgroundColor: 'rgba(29, 78, 216, 0.2)',
        tension: 0.3
      }
    ]
  };

  // Top Selling Products
  const productSalesMap = {};
  bills.forEach(bill => {
    if (bill.items && Array.isArray(bill.items)) {
      bill.items.forEach(item => {
        productSalesMap[item.name] = (productSalesMap[item.name] || 0) + Number(item.qty);
      });
    }
  });

  const topProducts = Object.entries(productSalesMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const topProductsChart = {
    labels: topProducts.map(p => p[0]),
    datasets: [
      {
        label: 'Units Sold',
        data: topProducts.map(p => p[1]),
        backgroundColor: '#7c3aed'
      }
    ]
  };


  // Aggregate sales by category
const categorySalesMap = {};
bills.forEach(bill => {
  if (bill.items && Array.isArray(bill.items)) {
    bill.items.forEach(item => {
      const category = item.category_name || "Uncategorized"; // use category_name from your item data
      categorySalesMap[category] = (categorySalesMap[category] || 0) + Number(item.qty * item.rate);
    });
  }
});

// Prepare chart data
const categories = Object.keys(categorySalesMap);
const categorySalesChart = {
  labels: categories,
  datasets: [
    {
      label: 'Sales by Category',
      data: categories.map(cat => categorySalesMap[cat]),
      backgroundColor: categories.map((_, i) => `hsl(${i * 60}, 70%, 50%)`)
    }
  ]
};

  return (
    <div className="homepage-container">
      {/* Header */}
      <header className="homepage-header">
        {/* <div className="logo"><Store size={32} color="#333" /></div> */}
        <div>
          <h1>Admin Dashboard</h1>
          {/* <h1>{storeName || 'Store Dashboard'}</h1> */}
        </div>
      </header>

      {/* Stats */}
      <section className="stats-section">
        {statsCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="stats-card" style={{ backgroundColor: card.bgColor }}>
              <div className="stats-icon"><Icon size={28} color={card.iconColor} /></div>
              <div className="stats-info">
                <p>{card.title}</p>
                <h3>{card.value}</h3>

              </div>
            </div>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section className="actions-section">
        <h3>Quick Actions</h3>
        <div className="cards-container">
          {actionCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                className="action-card"
                style={{ backgroundColor: card.bgColor }}
                onClick={() => navigate(card.page)}
              >
                <div className="icon-wrapper"><Icon size={32} color={card.iconColor} /></div>
                <div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Charts */}
      <section className="charts-section">
        <div className="chart-card">
          <h4>Daily Sales (Last 7 Days)</h4>
          {bills.length > 0 && <Line data={dailySalesChart} options={{ maintainAspectRatio: false }} />}
        </div>
        <div className="chart-card">
          <h4>Top Selling Products</h4>
          {Object.keys(productSalesMap).length > 0 && <Bar data={topProductsChart} options={{ maintainAspectRatio: false }} />}
        </div>
      </section>



    </div>
  );
};

export default HomePage;
