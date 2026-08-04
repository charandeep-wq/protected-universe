import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import { GoogleLogin } from "@react-oauth/google";
function Signup() {
  const [selectedRole, setSelectedRole] = useState("healthcare");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [success, setSuccess] = useState("");
  const [formData,setFormData] = useState({

    full_name:"",
    email:"",
    phone:"",
    password:"",
    confirm_password:""

});
const handleSignup = async(e)=>{

e.preventDefault();

try{

setError("");
setSuccess("");


const response = await fetch(
"http://127.0.0.1:9099/auth/signup",
{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

full_name:formData.full_name,
email:formData.email,
phone:formData.phone,
password:formData.password,
role:selectedRole

})

});


const data =
  await response.json();
  console.log(
  "NORMAL SIGNUP BACKEND RESPONSE:",
  data
);

console.log(
  "NORMAL SIGNUP STATUS:",
  response.status
);


console.log(
  "NORMAL SIGNUP BACKEND RESPONSE:",
  data
);

console.log(
  "STATUS:",
  response.status
);


if (!response.ok) {

throw new Error(
data.detail || "Signup failed"
);

}



localStorage.setItem(
"malnutrition_token",
data.access_token
);


localStorage.setItem(
"malnutrition_user",
JSON.stringify(data.user)
);



setSuccess(
"Account created successfully. Redirecting..."
);



setTimeout(()=>{

if(data.user.role==="admin")
{
navigate("/admin-dashboard");
}

else if(data.user.role==="parent")
{
navigate("/parent-dashboard");
}

else
{
navigate("/healthcare-dashboard");
}


},1000);



}

catch(error){

setError(error.message);

}

};

  return (
    <div className="signup-page">

      {/* LEFT INFORMATION SECTION */}

      <section className="signup-info">

        <div className="brand">

          <div className="brand-icon">
            ♡
            <span>✚</span>
          </div>

          <div>
            <h2>NutriMap AI</h2>
            <p>Malnutrition Risk Mapping</p>
          </div>

        </div>


        <div className="platform-tag">
          AI-POWERED HEALTHCARE PLATFORM
        </div>


        <div className="hero-content">

          <h1>
            Better child health
            <br />

            begins with
            <span> early action.</span>
          </h1>

          <p>
            Create an account to access intelligent malnutrition
            risk prediction, personalized intervention
            recommendations, child health records, and
            GIS-based risk mapping.
          </p>

        </div>


        <div className="feature-list">

          <div className="feature">

            <div className="feature-icon">
              🧠
            </div>

            <div>

              <h3>
                AI Risk Prediction
              </h3>

              <p>
                Identify malnutrition risk using
                trained machine learning.
              </p>

            </div>

          </div>


          <div className="feature">

            <div className="feature-icon">
              🛡️
            </div>

            <div>

              <h3>
                Smart Intervention Support
              </h3>

              <p>
                Receive suitable recommendations
                based on risk factors.
              </p>

            </div>

          </div>


          <div className="feature">

            <div className="feature-icon">
              📍
            </div>

            <div>

              <h3>
                GIS Risk Mapping
              </h3>

              <p>
                Visualize geographical malnutrition
                risk patterns.
              </p>

            </div>

          </div>

        </div>


        <div className="bottom-message">

          <div className="bottom-icon">
            🛡️
          </div>

          <div>

            <strong>
              AI-Based Malnutrition Risk Mapping &
              <br />
              Intervention Recommender
            </strong>

            <p>
              Empowering communities. Improving child health.
            </p>

          </div>

        </div>

      </section>


      {/* RIGHT SIGNUP SECTION */}

      <section className="signup-form-section">

        <div className="signup-card">

          <div className="signup-heading">

            <h1>
              Create your account
            </h1>

            <p>
              Join the healthcare network and begin using
              <span> NutriMap AI.</span>
            </p>

          </div>


          <form 
className="signup-form"
onSubmit={handleSignup}
>

            {/* NAME AND EMAIL */}

            <div className="two-inputs">

              <div className="input-group">

                <label>
                  Full Name
                </label>

                <div className="input-box">

                  <span>
                    ♙
                  </span>

                  <input
type="text"
placeholder="Enter your full name"

onChange={(e)=>
setFormData({
...formData,
full_name:e.target.value
})
}

/>

                </div>

              </div>


              <div className="input-group">

                <label>
                  Gmail Address
                </label>

                <div className="input-box">

                  <span>
                    ✉
                  </span>

                  <input
type="email"
placeholder="example@gmail.com"

onChange={(e)=>
setFormData({
...formData,
email:e.target.value
})
}

/>

                </div>

              </div>

            </div>


            {/* PHONE */}

            <div className="input-group">

              <label>
                Phone Number
              </label>

              <div className="input-box">

                <span>
                  ☎
                </span>

                <input
type="tel"
placeholder="Enter 10-digit phone number"

onChange={(e)=>
setFormData({
...formData,
phone:e.target.value
})
}

/>

              </div>

            </div>


            {/* ROLE */}

            <div className="role-section">

              <label>
                Register as
              </label>

              <div className="role-grid">

                <button
                  type="button"
                  className={
                    selectedRole === "healthcare"
                      ? "role-card selected"
                      : "role-card"
                  }

                  onClick={() =>
                    setSelectedRole("healthcare")
                  }
                >

                  <div className="role-image">
                    👩‍⚕️
                  </div>

                  <h3>
                    Healthcare Worker
                  </h3>

                  <p>
                    ASHA / Anganwadi Worker
                  </p>

                  {selectedRole === "healthcare" && (

                    <div className="selected-mark">
                      ✓
                    </div>

                  )}

                </button>


                <button
                  type="button"
                  className={
                    selectedRole === "admin"
                      ? "role-card selected"
                      : "role-card"
                  }

                  onClick={() =>
                    setSelectedRole("admin")
                  }
                >

                  <div className="role-image">
                    🛡️
                  </div>

                  <h3>
                    Administrator
                  </h3>

                  <p>
                    System management
                  </p>

                  {selectedRole === "admin" && (

                    <div className="selected-mark">
                      ✓
                    </div>

                  )}

                </button>


                <button
                  type="button"
                  className={
                    selectedRole === "parent"
                      ? "role-card selected"
                      : "role-card"
                  }

                  onClick={() =>
                    setSelectedRole("parent")
                  }
                >

                  <div className="role-image">
                    👨‍👩‍👧
                  </div>

                  <h3>
                    Individual / Parent
                  </h3>

                  <p>
                    Manage your child's health
                    <br />
                    and risk information
                  </p>

                  {selectedRole === "parent" && (

                    <div className="selected-mark">
                      ✓
                    </div>

                  )}

                </button>

              </div>

            </div>


            {/* PASSWORD */}

            <div className="two-inputs">

              <div className="input-group">

                <label>
                  Password
                </label>

                <div className="input-box">

                  <span>
                    🔒
                  </span>

                  <input
type="password"
placeholder="Create password"

onChange={(e)=>
setFormData({
...formData,
password:e.target.value
})
}

/>

                </div>

              </div>


              <div className="input-group">

                <label>
                  Confirm Password
                </label>

                <div className="input-box">

                  <span>
                    🔒
                  </span>

                  <input
type="password"
placeholder="Confirm password"

onChange={(e)=>
setFormData({
...formData,
confirm_password:e.target.value
})
}

/>

                </div>

              </div>

            </div>


            {/* TERMS */}

            <label className="terms">

              <input
                type="checkbox"
              />

              <span>

                I agree to the

                <b>
                  Terms of Service
                </b>

                and

                <b>
                  Privacy Policy
                </b>

              </span>

            </label>
            {
 error && (
   <div className="login-error">
     ⚠ {error}
   </div>
 )
}


{
 success && (
   <div className="login-success">
     ✓ {success}
   </div>
 )
}


            {/* CREATE BUTTON */}

            <button
              type="submit"
              className="create-button"
            >

              <span>
                🔒
              </span>

              Create Secure Account

              <strong>
                →
              </strong>

            </button>
            
            


            {/* DIVIDER */}

            <div className="or-divider">

              <span></span>

              <p>
                OR
              </p>

              <span></span>

            </div>
            


            {/* GOOGLE */}

           <div className="google-login-container">
            

  <GoogleLogin

    onSuccess={async (credentialResponse) => {

      console.log("GOOGLE BUTTON SUCCESS TRIGGERED");

      try {

        setError("");
        setSuccess("");
        console.log(
  "GOOGLE SIGNUP RESPONSE:",
  credentialResponse
);
        console.log("Google Credential Response:", credentialResponse);
console.log("Google Token:", credentialResponse.credential);
console.log(
"GOOGLE SIGNUP RESPONSE:",
credentialResponse
);

        const googleToken =
          credentialResponse.credential;


        const response = await fetch(

          "http://127.0.0.1:9099/auth/google-signup",
          {

            method: "POST",

            headers: {

              "Content-Type":
                "application/json"

            },

            body: JSON.stringify({

              token: googleToken,

              role: selectedRole

            })

          }

        );


        const data =
          await response.json();


        if (!response.ok) {

          throw new Error(

            data.detail ||
            "Google signup failed"

          );

        }


        console.log(

          "Google Signup User:",

          data

        );


        localStorage.setItem(
        "malnutrition_token",
        data.access_token
        );

        localStorage.setItem(
        "malnutrition_user",
        JSON.stringify(data.user)
        );

        setSuccess(

          "Google account created successfully. Redirecting..."

        );


        setTimeout(() => {

          if (
            data.user.role === "admin"
          ) {

            navigate(
              "/admin-dashboard"
            );

          }

          else if (
            data.user.role === "parent"
          ) {

            navigate(
              "/parent-dashboard"
            );

          }

          else {

            navigate(
              "/healthcare-dashboard"
            );

          }

        }, 700);


      }

      catch (error) {

        console.error(

          "Google Signup Error:",

          error

        );


        setError(

          error.message ||

          "Google signup failed. Please try again."

        );

      }

    }}


    onError={() => {

      console.log("GOOGLE SIGNUP FAILED");

      setError(
        "Google signup was cancelled or failed."
      );

}}


    text="continue_with"

    shape="rectangular"

    theme="outline"

    size="large"

    width="400"

  />

</div>


            {/* LOGIN */}

            <p className="login-text">

              Already have an account?

              <a href="/login">
                Login here
              </a>

            </p>

          </form>

        </div>

      </section>

    </div>
  );
}

export default Signup;