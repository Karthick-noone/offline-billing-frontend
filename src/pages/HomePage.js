import React from 'react';
import './../assets/css/Homepage.css';
import {
  LogIn,
  ShoppingCart,
  Package,
  FileBarChart,
  Store,
  Users,
  DollarSign,
  Clock,
  PackageCheck,
  Settings
} from 'lucide-react';

const HomePage = ({ navigate }) => {

  const statsCards = [
    { title: 'Today Sales', value: '₹12,500', icon: DollarSign, bgColor: '#dcfce7', iconColor: '#15803d' },
    { title: 'Total Customers', value: 120, icon: Users, bgColor: '#e0f2ff', iconColor: '#1d4ed8' },
    { title: 'Products in Stock', value: 320, icon: PackageCheck, bgColor: '#ede9fe', iconColor: '#7c3aed' },
    { title: 'Pending Bills', value: 5, icon: Clock, bgColor: '#fff7ed', iconColor: '#ea580c' }
  ];

  const actionCards = [
    { title: 'Quick Billing', description: 'Start billing customers', icon: ShoppingCart, page: 'billing', bgColor: '#dcfce7', iconColor: '#15803d' },
    { title: 'Manage Products', description: 'View and manage inventory', icon: Package, page: 'AddItem', bgColor: '#ede9fe', iconColor: '#7c3aed' },
    { title: 'View Reports', description: 'Access analytics', icon: FileBarChart, page: 'reports', bgColor: '#fff7ed', iconColor: '#ea580c' },
    { title: 'Settings', description: 'Manage store & password', icon: Settings, page: 'Settings', bgColor: '#e0f2ff', iconColor: '#1d4ed8' }
  ];

  const recentSales = [
    { id: 101, customer: 'Karthick', total: '₹1,200', date: '13 Sep 2025' },
    { id: 102, customer: 'Arun', total: '₹800', date: '13 Sep 2025' },
    { id: 103, customer: 'Priya', total: '₹2,500', date: '12 Sep 2025' },
    { id: 104, customer: 'Ramesh', total: '₹1,050', date: '12 Sep 2025' },
    { id: 105, customer: 'Sita', total: '₹1,800', date: '11 Sep 2025' },
    { id: 106, customer: 'Ravi', total: '₹950', date: '11 Sep 2025' },
    { id: 107, customer: 'Meena', total: '₹1,400', date: '10 Sep 2025' }
  ];

  return (
    <div className="homepage-container">

      {/* Header */}
      <header className="homepage-header">
        {/* <div className="header-left"> */}
          <div className="logo">
            <Store size={32} color="#333" />
          </div>
          <div>
            <h1>Pandian Stores</h1>
            {/* <p>Supermarket Billing System</p> */}
          </div>
        {/* </div> */}
      </header>

      {/* Stats Section */}
      <section className="stats-section">
        {statsCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="stats-card" style={{ backgroundColor: card.bgColor }}>
              <div className="stats-icon">
                <Icon size={28} color={card.iconColor} />
              </div>
              <div className="stats-info">
                <h3>{card.value}</h3>
                <p>{card.title}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Quick Action Cards */}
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
                <div className="icon-wrapper">
                  <Icon size={32} color={card.iconColor} />
                </div>
                <div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Sales Table */}
      <section className="recent-activity">
        <h3>Recent Sales</h3>
        <div className="table-wrapper">
          <table className="recent-table">
            <thead>
              <tr>
                <th>Bill ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.map(sale => (
                <tr key={sale.id}>
                  <td>{sale.id}</td>
                  <td>{sale.customer}</td>
                  <td>{sale.total}</td>
                  <td>{sale.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
