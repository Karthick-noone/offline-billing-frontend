import React, { useState } from "react";
import { Users, UserPlus, Repeat } from "lucide-react";
import "./../assets/css/CustomerReports.css";
import { Download } from "lucide-react";

export default function CustomerReports() {
    const [monthFilter, setMonthFilter] = useState("2025-09");

    const customers = [
        {
            id: 1,
            name: "Karthick",
            bills: 5,
            lastPurchase: "2025-09-01",
            joined: "2025-06-12",
        },
        {
            id: 2,
            name: "Arun",
            bills: 3,
            lastPurchase: "2025-08-20",
            joined: "2025-08-05",
        },
        {
            id: 3,
            name: "Praveen",
            bills: 1,
            lastPurchase: "2025-09-08",
            joined: "2025-09-02",
        },
        {
            id: 4,
            name: "Deepak",
            bills: 6,
            lastPurchase: "2025-09-05",
            joined: "2025-07-01",
        },
    ];

    // total customers
    const totalCustomers = customers.length;

    // new customers (based on month filter)
    const newCustomers = customers.filter((c) =>
        c.joined.startsWith(monthFilter)
    ).length;

    // regular customers (e.g., more than 3 bills)
    const regularCustomers = customers.filter((c) => c.bills > 3).length;

    return (
        <div className="customer-reports">


            <div className="report-topbar">

                <h1>Customer Reports</h1>
                <div>
                    <label>Select Month: </label>
                    <input
                        type="month"
                        value={monthFilter}
                        onChange={(e) => setMonthFilter(e.target.value)}
                    />
                </div>
            </div>

            <div className="report-cards">
                <div className="report-card">
                    <div className="card-content">
                        <Users className="icon total" />
                        <div>
                            <p>Total Customers</p>
                            <h3>{totalCustomers}</h3>
                        </div>
                    </div>
                </div>

                <div className="report-card">
                    <div className="card-content">
                        <UserPlus className="icon new" />
                        <div>
                            <p>New Customers ({monthFilter})</p>
                            <h3>{newCustomers}</h3>
                        </div>
                    </div>
                </div>

                <div className="report-card">
                    <div className="card-content">
                        <Repeat className="icon regular" />
                        <div>
                            <p>Regular Customers</p>
                            <h3>{regularCustomers}</h3>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
