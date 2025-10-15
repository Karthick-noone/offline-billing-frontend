import React from "react";
import "./../assets/css/ShortcutsPage.css";

const ShortcutsPage = () => {
  const shortcuts = [
    { keys: "Ctrl + Z", action: "Create New Bill" },
    { keys: "Ctrl + X", action: "Open Pending Bill" },
    { keys: "Ctrl + S", action: "Save Current Bill" },
    { keys: "Ctrl + P", action: "Print Previous Bill" },
    { keys: "Ctrl + R", action: "Refresh The Page" },
    { keys: "Ctrl + C", action: "Clear The Bill" },
    { keys: "Ctrl + H", action: "Open Admin Dashboard" },
    { keys: "Ctrl + F", action: "Focus The Item Name Field" },
    { keys: "Alt + F4", action: "Close The App" },
    { keys: "F11", action: "Minimize/Maximize Window" },
    // { keys: "Ctrl + 3", action: "Set Payment Mode: UPI" },
    // Add more shortcuts as needed
  ];

  return (
    <div className="shortcuts-page">
      <h1>Keyboard Shortcuts</h1>
      <table className="shortcuts-table">
        <thead>
          <tr>
            <th>Shortcut Keys</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {shortcuts.map((sc, idx) => (
            <tr key={idx}>
              <td className="shortcut-keys">{sc.keys}</td>
              <td>{sc.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="note">
        Use these keyboard shortcuts while on the Billing Page to speed up
        billing tasks.
      </p>
    </div>
  );
};

export default ShortcutsPage;
