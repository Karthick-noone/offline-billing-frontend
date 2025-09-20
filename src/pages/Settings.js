import React, { useState, useEffect } from "react";
import { Upload, User, Lock, Store, Save } from "lucide-react";
import "./../assets/css/Settings.css";
import { ApiUrl } from "../utils/api/ApiUrl";

export default function Settings() {
    const [storeName, setStoreName] = useState("Pandian Stores");
    const [storeAddress, setStoreAddress] = useState("");
    const [gstin, setGstin] = useState("");
    const [phone, setPhone] = useState("");
    const [storeDetails, setStoreDetails] = useState("Supermarket Billing System, Marthandam");
    const [logo, setLogo] = useState(null);


    const [profile, setProfile] = useState({
        name: "Admin User",
        email: "admin@mail.com",
        mobile: "9876543210",
    });

    const [passwords, setPasswords] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });


    // Fetch store details
    useEffect(() => {
        fetch(`${ApiUrl}/api/store/fetch-store-details`)
            .then((res) => res.json())

            .then((data) => {
                console.log("Fetched store details:", data);

                if (data.length > 0) {
                    const store = data[0]; // assuming single store
                    setStoreName(store.store_name);
                    setStoreAddress(store.store_address);
                    setGstin(store.gstin);
                    setPhone(store.phone);
                    // setStoreLogo(store.logo);
                }
            })
            .catch((err) => console.error(err));
    }, []);

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogo(URL.createObjectURL(file));
        }
    };

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfile({ ...profile, [name]: value });
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswords({ ...passwords, [name]: value });
    };

    const handleSave = () => {
        alert("Settings saved successfully!");
    };

    return (
        <div className="settings-page">
            <h2 className="settings-title">Settings</h2>
            <div className="store-details-section">

                <section className="store-section">
                    <h3><Store size={20} /> Store Details</h3>

                    {/* <div className="settings-group">
                        <label>Store Logo</label>
                        <div className="logo-upload">
                            {logo ? (
                                <img src={logo} alt="Store Logo" className="store-logo" />
                            ) : (
                                <div className="logo-placeholder">No Logo</div>
                            )}

                            <input type="file" id="logoInput" onChange={handleLogoChange} hidden />

                            <label htmlFor="logoInput" className="store-logo-upload-btn">
                                <Upload size={16} /> Choose Logo
                            </label>
                        </div>
                    </div> */}

                    <div style={{ display: 'flex', gap: '30px' }}>
                        <div className="settings-group" style={{ flex: '2' }}>
                            <label>Store Name</label>
                            <input
                                type="text"
                                value={storeName}
                                onChange={(e) => setStoreName(e.target.value)}
                                readOnly
                            />
                        </div>
                        <div className="settings-group" style={{ flex: '2' }}>
                            <label>GSTIN</label>
                            <input
                                type="text"
                                value={gstin}
                                onChange={(e) => setGstin(e.target.value)}
                                readOnly
                            />
                        </div>
                    </div>


                    <div className="settings-group">
                        <label>Store Address</label>
                        <textarea
                            value={storeAddress}
                            onChange={(e) => setStoreDetails(e.target.value)}
                            readOnly
                        />
                    </div>

                    <div className="settings-group">
                        <label>Store Phone Number</label>
                        <input
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            readOnly
                        />
                    </div>
                </section>


                <section className="user-section">
                    <h3><User size={20} /> User Profile</h3>
                    <div className="settings-row">
                        <div className="settings-group">
                            <label>Name</label>
                            <input
                                type="text"
                                name="name"
                                value={profile.name}
                                onChange={handleProfileChange}
                                readOnly
                            />
                        </div>
                        <div className="settings-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={profile.email}
                                onChange={handleProfileChange}
                                readOnly
                            />
                        </div>
                        <div className="settings-group">
                            <label>Mobile</label>
                            <input
                                type="text"
                                name="mobile"
                                value={profile.mobile}
                                onChange={handleProfileChange}
                                readOnly
                            />
                        </div>
                    </div>
                </section>

            </div>

            <section className="password-section">
                <h3><Lock size={20} /> Change Password</h3>
                <div className="settings-row">
                    <div className="settings-group">
                        <label>Old Password</label>
                        <input
                            type="password"
                            name="oldPassword"
                            value={passwords.oldPassword}
                            onChange={handlePasswordChange}
                        />
                    </div>
                    <div className="settings-group">
                        <label>New Password</label>
                        <input
                            type="password"
                            name="newPassword"
                            value={passwords.newPassword}
                            onChange={handlePasswordChange}
                        />
                    </div>
                    <div className="settings-group">
                        <label>Confirm Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={passwords.confirmPassword}
                            onChange={handlePasswordChange}
                        />
                    </div>
                </div>
            </section>
{/* 
            <button className="save-btn" onClick={handleSave}>
                <Save className="save-icon-btn" /> <span>Save Changes</span>
            </button> */}
        </div>
    );
}
