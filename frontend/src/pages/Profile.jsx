import {
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import useAuth from "../hooks/useAuth";

import "../styles/Form.css";

function Profile() {
  const {
    user,
  } = useAuth();

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="My Profile"
          description="View your account and role information."
        />

        <div className="profile-card">
          <div className="profile-main">
            <div className="profile-large-avatar">
              {user?.name
                ?.charAt(0)
                ?.toUpperCase()}
            </div>

            <div>
              <p>
                ACCOUNT
                PROFILE
              </p>

              <h2>
                {user?.name}
              </h2>

              <span>
                {user?.role ===
                "admin"
                  ? "Administrator"
                  : "ASHA Healthcare Worker"}
              </span>
            </div>
          </div>

          <div className="profile-details">
            <div>
              <User
                size={20}
              />

              <div>
                <span>
                  Full Name
                </span>

                <strong>
                  {
                    user?.name
                  }
                </strong>
              </div>
            </div>

            <div>
              <Mail
                size={20}
              />

              <div>
                <span>
                  Email
                </span>

                <strong>
                  {
                    user?.email
                  }
                </strong>
              </div>
            </div>

            <div>
              <Phone
                size={20}
              />

              <div>
                <span>
                  Phone
                </span>

                <strong>
                  {
                    user?.phone
                  }
                </strong>
              </div>
            </div>

            <div>
              <ShieldCheck
                size={20}
              />

              <div>
                <span>
                  Role
                </span>

                <strong>
                  {user?.role}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;