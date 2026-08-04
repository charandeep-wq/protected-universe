import { Bell } from "lucide-react";
import useAuth from "../hooks/useAuth";

function Navbar({
  title,
  description,
}) {

  const { user } = useAuth();

  return (
    <header className="top-navbar">

      <div>
        <p className="page-label">
          NUTRITION HEALTHCARE
        </p>

        <h1>
          {title}
        </h1>

        <span>
          {description}
        </span>
      </div>


      <div className="navbar-right">

        <button className="notification-button">
          <Bell size={21} />
          <span className="notification-dot" />
        </button>


        <div className="top-user">

          <div className="top-avatar">
            {user?.full_name
              ?.charAt(0)
              ?.toUpperCase()}
          </div>


          <div>

            <h4>
              {user?.full_name}
            </h4>

            <p>
              Online
            </p>

          </div>

        </div>

      </div>

    </header>
  );
}

export default Navbar;