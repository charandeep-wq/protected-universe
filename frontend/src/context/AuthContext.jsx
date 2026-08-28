import {
  createContext,
  useEffect,
  useState,
} from "react";

import axios from "axios";


// =====================================================
// AUTH CONTEXT
// =====================================================

export const AuthContext = createContext(null);


// =====================================================
// BACKEND URL
// =====================================================

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9099";


// =====================================================
// STORAGE KEYS
// =====================================================

const TOKEN_KEY = "malnutrition_token";
const USER_KEY = "malnutrition_user";


// =====================================================
// AXIOS INSTANCE
// =====================================================

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});


// =====================================================
// AUTH PROVIDER
// =====================================================

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);


  // ===================================================
  // LOAD AUTH SESSION
  // ===================================================

  useEffect(() => {

    console.log("=================================");
    console.log("AUTH INITIALIZATION");
    console.log("=================================");


    try {

      const savedToken =
        localStorage.getItem(TOKEN_KEY);

      const savedUser =
        localStorage.getItem(USER_KEY);


      console.log(
        "Saved token:",
        Boolean(savedToken)
      );

      console.log(
        "Saved user:",
        savedUser
      );


      // -----------------------------------------------
      // BOTH TOKEN AND USER MUST EXIST
      // -----------------------------------------------

      if (savedToken && savedUser) {

        try {

          const parsedUser =
            JSON.parse(savedUser);


          if (
            parsedUser &&
            parsedUser.id &&
            parsedUser.email &&
            parsedUser.role
          ) {

            console.log(
              "AUTH USER RESTORED:",
              parsedUser
            );

            setUser(parsedUser);

          } else {

            console.warn(
              "Saved user data is invalid."
            );

            localStorage.removeItem(
              TOKEN_KEY
            );

            localStorage.removeItem(
              USER_KEY
            );

          }

        } catch (parseError) {

          console.error(
            "Failed to parse saved user:",
            parseError
          );

          localStorage.removeItem(
            TOKEN_KEY
          );

          localStorage.removeItem(
            USER_KEY
          );
        }

      } else {

        console.log(
          "NO VALID AUTH SESSION"
        );

      }

    } catch (error) {

      console.error(
        "AUTH INITIALIZATION ERROR:",
        error
      );

    } finally {

      setLoading(false);

    }

  }, []);


  // ===================================================
  // NORMAL LOGIN
  // ===================================================

  const login = async (
    email,
    password
  ) => {

    console.log(
      "================================="
    );

    console.log(
      "NORMAL LOGIN"
    );

    console.log(
      "================================="
    );


    try {

      const response =
        await api.post(
          "/auth/login",
          {
            email,
            password,
          }
        );


      const data =
        response.data;


      console.log(
        "Normal login response:",
        data
      );


      if (
        !data ||
        !data.success ||
        !data.access_token ||
        !data.user
      ) {

        throw new Error(
          "Invalid login response from server."
        );

      }


      // -----------------------------------------------
      // SAVE TOKEN
      // -----------------------------------------------

      localStorage.setItem(
        TOKEN_KEY,
        data.access_token
      );


      // -----------------------------------------------
      // SAVE USER
      // -----------------------------------------------

      localStorage.setItem(
        USER_KEY,
        JSON.stringify(data.user)
      );


      // -----------------------------------------------
      // UPDATE AUTH CONTEXT
      // -----------------------------------------------

      setUser(data.user);


      console.log(
        "NORMAL LOGIN SUCCESS"
      );

      console.log(
        "User:",
        data.user
      );


      return data;


    } catch (error) {

      console.error(
        "NORMAL LOGIN ERROR:",
        error
      );

      if (
        error?.code ===
        "ECONNABORTED"
      ) {

        console.error(
          "BACKEND REQUEST TIMED OUT."
        );

      }

      throw error;

    }

  };


  // ===================================================
  // GOOGLE LOGIN
  // ===================================================

  const googleLogin = async (
    googleToken,
    role
  ) => {

    console.log(
      "================================="
    );

    console.log(
      "GOOGLE LOGIN FROM AUTH CONTEXT"
    );

    console.log(
      "================================="
    );


    console.log(
      "Role:",
      role
    );

    console.log(
      "Token received:",
      Boolean(googleToken)
    );


    // -----------------------------------------------
    // VALIDATE TOKEN
    // -----------------------------------------------

    if (!googleToken) {

      throw new Error(
        "Google token is missing."
      );

    }


    // -----------------------------------------------
    // VALIDATE ROLE
    // -----------------------------------------------

    const validRoles = [
      "parent",
      "asha_worker",
      "district_admin",
      "head_admin",
      "guide"
    ];


    if (
      !validRoles.includes(role)
    ) {

      throw new Error(
        "Invalid user role selected."
      );

    }


    try {

      console.log(
        "Calling backend Google login..."
      );


      // ---------------------------------------------
      // CALL FASTAPI
      // ---------------------------------------------

      const response =
        await api.post(
          "/auth/google-login",
          {
            token: googleToken,
            role: role,
          }
        );


      console.log(
        "Backend Google login response received."
      );


      const data =
        response.data;


      console.log(
        "Google backend response:",
        data
      );


      // ---------------------------------------------
      // VALIDATE RESPONSE
      // ---------------------------------------------

      if (
        !data ||
        !data.success
      ) {

        throw new Error(
          data?.message ||
          "Google login failed."
        );

      }


      if (
        !data.access_token
      ) {

        throw new Error(
          "Server did not return an access token."
        );

      }


      if (
        !data.user
      ) {

        throw new Error(
          "Server did not return user information."
        );

      }


      // ---------------------------------------------
      // IMPORTANT
      // USE DATABASE ROLE
      // ---------------------------------------------

      const loggedInUser =
        data.user;


      console.log(
        "Authenticated Google user:",
        loggedInUser
      );

      console.log(
        "Database role:",
        loggedInUser.role
      );


      // ---------------------------------------------
      // SAVE JWT
      // ---------------------------------------------

      localStorage.setItem(
        TOKEN_KEY,
        data.access_token
      );


      // ---------------------------------------------
      // SAVE USER
      // ---------------------------------------------

      localStorage.setItem(
        USER_KEY,
        JSON.stringify(loggedInUser)
      );


      console.log(
        "Google token saved."
      );

      console.log(
        "Google user saved."
      );


      // ---------------------------------------------
      // UPDATE REACT AUTH STATE
      // ---------------------------------------------

      setUser(loggedInUser);


      console.log(
        "AUTH CONTEXT USER UPDATED:"
      );

      console.log(
        loggedInUser
      );


      console.log(
        "GOOGLE LOGIN SUCCESSFUL"
      );


      return data;


    } catch (error) {

      console.error(
        "================================="
      );

      console.error(
        "GOOGLE LOGIN AUTH CONTEXT ERROR"
      );

      console.error(
        "================================="
      );


      console.error(
        error
      );


      console.error(
        "Response:",
        error?.response?.data
      );


      console.error(
        "Status:",
        error?.response?.status
      );


      console.error(
        "Message:",
        error?.message
      );


      throw error;
    }

  };


  // ===================================================
  // LOGOUT
  // ===================================================

  const demoLogin = async (demoRole = "parent") => {
    try {
      console.log("Calling backend demo login for role:", demoRole);
      const response = await api.post("/auth/demo-login", { demo_role: demoRole });
      const data = response.data;
      if (data?.access_token && data?.user) {
        localStorage.setItem(TOKEN_KEY, data.access_token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        setUser(data.user);
        return { success: true, access_token: data.access_token, user: data.user };
      }
      throw new Error(data?.message || "Demo login failed");
    } catch (err) {
      console.warn("Backend demo login failed:", err);
      throw err;
    }
  };

  const fetchMe = async () => {
    try {
      const response = await api.get("/auth/me");
      if (response.data?.user) {
        const updated = response.data.user;
        localStorage.setItem(USER_KEY, JSON.stringify(updated));
        setUser(updated);
        return updated;
      }
    } catch (err) {
      console.warn("fetchMe failed:", err);
    }
    return user;
  };

  const updateProfile = async (payload) => {
    const response = await api.put("/users/me", payload);
    if (response.data?.user) {
      const updated = response.data.user;
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      setUser(updated);
      return updated;
    }
    throw new Error(response.data?.message || "Failed to update profile.");
  };

  const uploadProfilePhoto = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/users/me/profile-photo", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    if (response.data?.user) {
      const updated = response.data.user;
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      setUser(updated);
      return updated;
    }
    throw new Error(response.data?.message || "Failed to upload profile photo.");
  };

  const logout = () => {

    console.log(
      "LOGGING OUT"
    );


    localStorage.removeItem(
      TOKEN_KEY
    );

    localStorage.removeItem(
      USER_KEY
    );


    setUser(null);

  };

  // ===================================================
  // AUTH STATE
  // ===================================================

  const isAuthenticated =
    Boolean(user);


  // ===================================================
  // CONTEXT VALUE
  // ===================================================

  const signup = async (payload) => {
    try {
      const response = await api.post("/auth/signup", payload);
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const contextValue = {

    user,

    loading,

    login,

    googleLogin,

    signup,

    demoLogin,

    fetchMe,

    updateProfile,

    uploadProfilePhoto,

    logout,

    isAuthenticated,

    // The raw JWT token for components that need to pass it to the API
    token: localStorage.getItem(TOKEN_KEY) || null,

  };


  console.log(
    "AUTH CONTEXT VALUE:",
    contextValue
  );


  // ===================================================
  // PROVIDER
  // ===================================================

  return (

    <AuthContext.Provider
      value={contextValue}
    >

      {children}

    </AuthContext.Provider>

  );

}