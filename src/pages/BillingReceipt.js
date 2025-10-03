import React, { useState, useEffect } from "react";
import "./../assets/css/BillingReceipt.css";
import { ApiUrl } from "../utils/api/ApiUrl";
import InvoiceReceipt from "./Invoice";
import { Save } from "lucide-react";
import GlobalAlert from "../components/GlobalAlert";

const EditableBilling = ({ storeName: globalStoreName, onStoreNameUpdate }) => {
    const [storeName, setStoreName] = useState("");
    const [storeAddress, setStoreAddress] = useState("");
    const [gstin, setGstin] = useState("");
    const [phone, setPhone] = useState("");
    const [alert, setAlert] = useState({ message: "", type: "success" });

    const [items, setItems] = useState([
        { name: "Biscuits", qty: 1, rate: 30, unit: "pkt", discount: 5, gstIncluded: 1 },
        { name: "Milk", qty: 1, rate: 45, unit: "ltr", discount: 0, gstIncluded: 1 },
        { name: "Bread", qty: 1, rate: 20, unit: "pcs", discount: 0, gstIncluded: 0 },
    ]);

    const [discount, setDiscount] = useState(50);
    const [billNo, setBillNo] = useState(123);
    const [billTo, setBillTo] = useState("Customer Name");

    useEffect(() => {
        setStoreName(globalStoreName); // sync if changed externally
    }, [globalStoreName]);

    const handleStoreNameChange = (e) => {
        const newName = e.target.value;
        setStoreName(newName);

        // Update global storeName immediately
        if (onStoreNameUpdate) {
            onStoreNameUpdate(newName);
        }
    };
    const prepareInvoiceItems = (items) => {
        return items.map((item) => {
            const qty = Number(item.qty || 1);
            const rate = Number(item.rate || 0);
            const unit = item.unit;

            let discount, amount;

            if (unit === "g" || unit === "ml") {
                // Use actual stored totals from backend
                discount = Number(item.discount || 0);
                amount = Number(item.total || item.amount || rate);
            } else {
                discount = Number(item.discount || 0) * qty;
                amount = (rate * qty) - discount;
            }

            return { ...item, rate, qty, discount, amount };
        });
    };


    useEffect(() => {
        fetch(`${ApiUrl}/api/store/fetch-store-details`)
            .then((res) => res.json())
            .then((data) => {
                if (data.length > 0) {
                    const store = data[0];
                    setStoreName(store.store_name);
                    setStoreAddress(store.store_address);
                    setGstin(store.gstin);
                    setPhone(store.phone);
                }
            })
            .catch((err) => console.error(err));
    }, []);

    const saveStoreDetails = async () => {
        try {
            const data = {
                store_name: storeName,
                store_address: storeAddress,
                gstin: gstin,
                phone: phone,
            };

            // Check if store exists
            const res = await fetch(`${ApiUrl}/api/store/fetch-store-details`);
            const existingStore = await res.json();

            if (existingStore.length > 0) {
                // Update
                await fetch(`${ApiUrl}/api/store/update-store-details/${existingStore[0].id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });
                // alert("Store details updated!");
                setAlert({ message: "Store details updated!", type: "success" });

            } else {
                // Create
                await fetch(`${ApiUrl}/api/store/add-store-details`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });
                // alert("Store details saved!");
                setAlert({ message: "Store details saved!", type: "success" });

            }
        } catch (err) {
            console.error(err);
            // alert("Error saving store details!");
            setAlert({ message: "Error saving store details!", type: "error" });

        }
    };


    return (
        <div className="billing-receipt-page">
            <div className="billing-editor">
                <h3>Edit Receipt & Store Details</h3>

                <div className="form-same-row">
                    <div className="form-same-group">
                        <label>Store Name</label>
                        <input value={storeName} onChange={handleStoreNameChange} />
                    </div>
                    <div className="form-same-group">
                        <label>GST No</label>
                        <input value={gstin} onChange={(e) => setGstin(e.target.value)} />
                    </div>
                </div>

                <div className="form-same-row">
                    <div className="form-same-group">
                        <label>Store Address</label>
                        <textarea value={storeAddress} onChange={(e) => setStoreAddress(e.target.value)} />
                    </div>
                </div>

                <div className="form-same-row">
                    <div className="form-same-group">
                        <label>Phone</label>
                        <input value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                </div>

                <button onClick={saveStoreDetails} className="save-store-btn">

                    <Save className="save-icon-btn" /> <span>Save Changes</span>
                </button>
            </div>

            <InvoiceReceipt
                storeName={storeName}
                storeAddress={storeAddress}
                gstin={gstin}
                phone={phone}
                billNo={billNo}
                customerName={billTo}
                items={prepareInvoiceItems(items)}
                discount={discount}
                gstIncluded={items.some(item => item.gstIncluded === 1)}
            />


            <GlobalAlert
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert({ message: "", type: "success" })}
            />
        </div>
    );
};

export default EditableBilling;
