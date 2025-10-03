import React, { useState, useEffect } from "react";
import { Store, Lock, Eye, EyeOff, Save } from "lucide-react";
import "./../assets/css/Settings.css";
import { ApiUrl } from "../utils/api/ApiUrl";
import GlobalAlert from "../components/GlobalAlert";

export default function Settings() {
    const [storeName, setStoreName] = useState("");
    const [storeAddress, setStoreAddress] = useState("");
    const [gstin, setGstin] = useState("");
    const [phone, setPhone] = useState("");
    const [alert, setAlert] = useState({ message: "", type: "success" });

    const [passwords, setPasswords] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState({
        oldPassword: false,
        newPassword: false,
        confirmPassword: false,
    });

    const togglePassword = (field) => {
        setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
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

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswords({ ...passwords, [name]: value });
    };

    const handleUpdatePassword = async () => {
        if (!passwords.oldPassword || !passwords.newPassword || !passwords.confirmPassword) {
            // alert("Please enter all password fields!");
            setAlert({ message: "Please enter all password fields!", type: "info" });

            return;
        }
        if (passwords.newPassword !== passwords.confirmPassword) {
            // alert("New password and confirm password do not match!");
            setAlert({ message: "New password and confirm password do not match!", type: "error" });

            return;
        }

        if (passwords.newPassword === passwords.oldPassword) {
            // alert("New password cannot be the same as the old password!");
            setAlert({ message: "New password cannot be the same as the old password!", type: "error" });

            return;
        }

        try {
            const res = await fetch(`${ApiUrl}/api/store/update-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: 2,
                    oldPassword: passwords.oldPassword,
                    newPassword: passwords.newPassword,
                }),
            });
            const data = await res.json();
            if (data.success) {
                // alert("Password updated successfully!");
                setAlert({ message: "Password updated successfully!", type: "success" });

                setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
            } else {
                // alert(data.message || "Failed to update password");
                setAlert({ message: data.message || "Failed to update password", type: "error" });

            }
        } catch (err) {
            console.error(err);
            // alert("Something went wrong!");
            setAlert({ message: "Something went wrong!", type: "error" });

        }
    };

    return (
        <div className="settings-page">
            <h3 className="settings-title">Store Details</h3>

            {/* Row Container */}
            <div className="settings-row-container">
                {/* Store Details */}
                <div className="store-card">
                    <div className="store-header">
                        <Store size={24} color="#4f46e5" />
                        <h3>{storeName || "Store Name"}</h3>
                    </div>
                    <div className="store-info">
                        <div className="info-row">
                            <label>GSTIN:</label>
                            <span>{gstin || "-"}</span>
                        </div>
                        <div className="info-row">
                            <label>Phone:</label>
                            <span>{phone || "-"}</span>
                        </div>
                        <div className="info-row address-row">
                            <label>Address:</label>
                            <span>{storeAddress || "-"}</span>
                        </div>
                    </div>
                </div>

                {/* Password Form */}
                <div className="password-card">
                    <h3>
                        <Lock size={20} /> Change Password
                    </h3>
                    <div className="password-form">
                        {["oldPassword", "newPassword", "confirmPassword"].map((field) => (
                            <div className="settings-group" key={field}>
                                <label>
                                    {field === "oldPassword"
                                        ? "Old Password"
                                        : field === "newPassword"
                                            ? "New Password"
                                            : "Confirm Password"}
                                </label>
                                <div className="password-wrapper">
                                    <input
                                        type={showPassword[field] ? "text" : "password"}
                                        name={field}
                                        value={passwords[field]}
                                        onChange={handlePasswordChange}
                                        required
                                    />
                                    <span
                                        className="password-toggle"
                                        onClick={() => togglePassword(field)}
                                    >
                                        {showPassword[field] ? <Eye size={16} /> : <EyeOff size={16} />}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="password-save-btn" onClick={handleUpdatePassword}>
                        <Save size={16} /> Update Password
                    </button>
                </div>
            </div>

            <GlobalAlert
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert({ message: "", type: "success" })}
            />
        </div>
    );
}
