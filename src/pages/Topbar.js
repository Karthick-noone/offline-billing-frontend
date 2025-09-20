import React, { useState } from "react";
// import { FaBars } from "react-icons/fa";
import "./../assets/css/Topbar.css";
// import { Link } from "react-router-dom";
import avatar from "./../assets/img/virat.jpg"
// import {  FaTimes } from "react-icons/fa";
import { Plus, Search, Edit, Trash2, Tags, X } from "lucide-react";

const Topbar = ({ toggleTheme, darkMode, toggleSidebar, sidebarOpen }) => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const toggleDropdown = () => setDropdownOpen(!dropdownOpen);
    const [searchTerm, setSearchTerm] = useState("");

    const clearSearch = () => setSearchTerm("");
    return (
        <div className="topbar">
            {/* Left section */}
            <div className="topbar-left">
                <button className="sidebar-toggle" onClick={toggleSidebar}>
                    {/* SVG Icon */}
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <rect width="18" height="18" x="3" y="3" rx="2"></rect>
                        <path d="M9 3v18"></path>
                    </svg>
                </button>

                <div className="search-container">
                    <Search className="topbar-search-icon" />
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="topbar-search"
                    />
                    {searchTerm && (
                        <X className="close-icon" onClick={clearSearch} />
                    )}
                </div>
            </div>

            {/* Right section */}
            <div className="topbar-right">


                <div
                    className={`profile-container ${dropdownOpen ? "active" : ""}`}
                    onClick={toggleDropdown}
                >
                    <img src={avatar} alt="Admin" className="profile-img" />
                    {/* <img src="https://i.pravatar.cc/40" alt="Admin" className="profile-img" /> */}
                    <span>Admin</span>


                </div>

            </div>
        </div>

    );
};

export default Topbar;
