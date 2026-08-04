function useAuth(){

  const token =
    localStorage.getItem(
      "malnutrition_token"
    );


  const storedUser =
    localStorage.getItem(
      "malnutrition_user"
    );


  const user =
    storedUser
    ? JSON.parse(storedUser)
    : null;


  return {
    user,
    isAuthenticated: Boolean(token)
  };

}


export default useAuth;