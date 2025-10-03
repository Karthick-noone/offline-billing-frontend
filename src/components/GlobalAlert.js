// src/components/GlobalAlert.js
import React, { useEffect } from "react";
import "./../assets/css/GlobalAlert.css";
import { X } from "lucide-react";

export default function GlobalAlert({ message, type = "success", onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000); // auto close after 3 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!message) return null;

  return (
    <div className={`global-alert ${type}`}>
      {message}
      <X onClick={onClose} className="alert-close-icon"/>
    </div>
  );
}
