import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";


function ProtectedRoute({
  children,
  allowedRole
}) {


  const {
    user,
    isAuthenticated
  } = useAuth();


  console.log("AUTH CHECK:", {
    user,
    isAuthenticated
  });



  if (!isAuthenticated) {

    return (
      <Navigate
        to="/"
        replace
      />
    );

  }



  if (
    allowedRole &&
    user?.role !== allowedRole
  ) {

    return (
      <Navigate
        to="/healthcare-dashboard"
        replace
      />
    );

  }



  return children;

}


export default ProtectedRoute;