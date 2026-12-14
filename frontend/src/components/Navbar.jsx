import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Plus } from "lucide-react";
import { Link } from "react-router";
import BrandMark from "./BrandMark";
import { useAuth } from "../context/useAuth";

export default function Navbar() {
  const { user, updatePreferences, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const closeMenu = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeMenu);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeMenu);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
  };

  return (
    <header className="topbar">
      <Link to="/" aria-label="NoteSphere home"><BrandMark /></Link>
      <div className="topbar-actions">
        <Link to="/create" className="primary-button"><Plus size={18} /> New note</Link>
        <div className="account-menu" ref={menuRef}>
          <button
            className="account-button"
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label={`${user?.name || "Account"} account menu`}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="avatar">{user?.name?.slice(0, 1).toUpperCase() || "N"}</span>
            <span>{user?.name?.split(" ")[0]}</span>
            <ChevronDown className="account-chevron" size={15} />
          </button>

          {menuOpen && (
            <div className="account-popover" role="menu">
              <div className="account-summary">
                <strong>{user?.name}</strong>
                <span>{user?.email}</span>
              </div>
              <div className="theme-control">
                <span className="menu-label">Appearance</span>
                <div className="theme-options" aria-label="Theme">
                  {["light", "system", "dark"].map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      className={user?.theme === theme ? "active" : ""}
                      aria-pressed={user?.theme === theme}
                      onClick={() => updatePreferences({ theme })}
                    >
                      {theme[0].toUpperCase() + theme.slice(1)}
                    </button>
                  ))}
                </div>
                <span className="menu-label">Accent</span>
                <div className="accent-options" aria-label="Accent color">
                  {["forest", "ocean", "violet", "amber"].map((accent) => (
                    <button
                      key={accent}
                      type="button"
                      className={`accent-swatch accent-${accent} ${user?.accent === accent ? "active" : ""}`}
                      aria-label={`${accent} accent`}
                      aria-pressed={user?.accent === accent}
                      onClick={() => updatePreferences({ accent })}
                    />
                  ))}
                </div>
              </div>
              <button type="button" role="menuitem" onClick={handleLogout}>
                <LogOut size={18} />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
