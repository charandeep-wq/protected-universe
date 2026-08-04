import {
  BarChart3,
  ClipboardList,
  HeartPulse,
  History,
  LogOut,
  Map,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import useAuth from "../hooks/useAuth";

import Logo from "./Logo";

function Sidebar() {
  const {
    user,
    logout,
  } = useAuth();

  const navigate =
    useNavigate();

  const healthcareMenu = [
    {
      name: "Dashboard",
      path:
        "/healthcare-dashboard",
      icon:
        <BarChart3 size={20} />,
    },
    {
      name:
        "Register Child",
      path:
        "/child-registration",
      icon:
        <UserPlus size={20} />,
    },
    {
      name:
        "Risk Prediction",
      path:
        "/risk-prediction",
      icon:
        <HeartPulse size={20} />,
    },
    {
      name:
        "Prediction History",
      path:
        "/prediction-history",
      icon:
        <History size={20} />,
    },
    {
      name:
        "Interventions",
      path:
        "/interventions",
      icon:
        <ClipboardList size={20} />,
    },
  ];

  const adminMenu = [
    {
      name:
        "Admin Dashboard",
      path:
        "/admin-dashboard",
      icon:
        <ShieldCheck size={20} />,
    },
    {
      name:
        "Prediction History",
      path:
        "/prediction-history",
      icon:
        <History size={20} />,
    },
    {
      name:
        "Interventions",
      path:
        "/interventions",
      icon:
        <ClipboardList size={20} />,
    },
    {
      name:
        "GIS Risk Map",
      path:
        "/gis-map",
      icon:
        <Map size={20} />,
    },
  ];

  const menu =
    user?.role === "admin"
      ? adminMenu
      : healthcareMenu;

  const handleLogout = () => {
    logout();

    navigate("/");
  };

  return (
    <aside className="sidebar">
      <Logo light />

      <div className="sidebar-user">
        <div className="sidebar-avatar">
          {user?.name
            ?.charAt(0)
            ?.toUpperCase()}
        </div>

        <div>
          <h4>
            {user?.name}
          </h4>

          <p>
            {user?.role ===
            "admin"
              ? "Administrator"
              : "Healthcare Worker"}
          </p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menu.map(
          (item) => (
            <NavLink
              key={
                item.path
              }
              to={
                item.path
              }
              className={({
                isActive,
              }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              {item.icon}

              <span>
                {item.name}
              </span>
            </NavLink>
          )
        )}

        <NavLink
          to="/profile"
          className={({
            isActive,
          }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          <User size={20} />

          <span>
            Profile
          </span>
        </NavLink>
      </nav>

      <button
        className="logout-button"
        onClick={
          handleLogout
        }
      >
        <LogOut size={20} />

        Logout
      </button>
    </aside>
  );
}

export default Sidebar;