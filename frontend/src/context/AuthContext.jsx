import {
  createContext,
  useEffect,
  useState
} from "react";

import axios from "axios";


// Create Context
export const AuthContext = createContext(null);


// Backend URL
const API_URL = "http://127.0.0.1:9099";



export function AuthProvider({children}) {


  const [user,setUser] = useState(null);

  const [loading,setLoading] = useState(true);



  // ===============================
  // LOAD SAVED USER
  // ===============================

  useEffect(()=>{


    const savedUser =
      localStorage.getItem(
        "malnutrition_user"
      );


    if(savedUser){

      setUser(
        JSON.parse(savedUser)
      );

    }


    setLoading(false);


  },[]);





  // ===============================
  // NORMAL LOGIN
  // ===============================


  const login = async(
    email,
    password
  )=>{


    const response =
      await axios.post(

        `${API_URL}/auth/login`,

        {
          email,
          password
        }

      );



    const data =
      response.data;



    localStorage.setItem(

      "malnutrition_token",

      data.access_token

    );



    localStorage.setItem(

      "malnutrition_user",

      JSON.stringify(
        data.user
      )

    );



    setUser(
      data.user
    );



    return data;


  };







  // ===============================
  // GOOGLE LOGIN
  // ===============================


  const googleLogin = async(

    googleToken,
    role

  )=>{


    const response =
      await axios.post(

        `${API_URL}/auth/google-login`,

        {

          token:googleToken,

          role:role

        }

      );



    const data =
      response.data;



    localStorage.setItem(

      "malnutrition_token",

      data.access_token

    );



    localStorage.setItem(

      "malnutrition_user",

      JSON.stringify(
        data.user
      )

    );



    setUser(
      data.user
    );



    return data;


  };







  // ===============================
  // LOGOUT
  // ===============================


  const logout=()=>{


    localStorage.removeItem(
      "malnutrition_token"
    );


    localStorage.removeItem(
      "malnutrition_user"
    );


    setUser(null);


  };





  return (

    <AuthContext.Provider

      value={{

        user,

        login,

        googleLogin,

        logout,

        loading,

        isAuthenticated:
          Boolean(user)

      }}

    >

      {children}

    </AuthContext.Provider>

  );


}