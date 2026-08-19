import { motion } from "framer-motion";
import { Menu, X, Leaf } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "../../styles/landing.css";


function LandingNavbar() {

  const [open, setOpen] = useState(false);

  const navigate = useNavigate();


  return (

    <motion.nav
      className="navbar"

      initial={{
        y: -80,
        opacity: 0
      }}

      animate={{
        y: 0,
        opacity: 1
      }}

      transition={{
        duration: 0.6
      }}
    >


      <div className="nav-container">


        {/* LOGO */}

        <div className="logo">

          <div className="logo-icon">
            <Leaf size={25}/>
          </div>


          <span>
            Nutri<span>Map</span>
          </span>


        </div>



        {/* DESKTOP MENU */}

        <div className="nav-links">


          <a href="#home">
            Home
          </a>


          <a href="#technology">
            Technology
          </a>


          <a href="#features">
            Features
          </a>


          <a href="#dashboard">
            Dashboard
          </a>


          <a href="#contact">
            Contact
          </a>


        </div>




        {/* ACTION BUTTONS */}

        <div className="nav-actions">


          <button
            className="login-btn"
            onClick={() => navigate("/login")}
          >

            Login

          </button>



          <button
            className="primary-btn"
            onClick={() => navigate("/login")}
          >

            Get Started

          </button>



        </div>




        {/* MOBILE BUTTON */}

        <button

          className="menu-btn"

          onClick={() => setOpen(!open)}

        >

          {
            open ?
            <X/> :
            <Menu/>
          }


        </button>


      </div>




      {/* MOBILE MENU */}


      {
        open &&


        <motion.div

          className="mobile-menu"


          initial={{
            opacity:0,
            height:0
          }}


          animate={{
            opacity:1,
            height:"auto"
          }}

        >


          <a href="#home">
            Home
          </a>


          <a href="#technology">
            Technology
          </a>


          <a href="#features">
            Features
          </a>


          <a href="#dashboard">
            Dashboard
          </a>


          <a href="#contact">
            Contact
          </a>



          <button

            onClick={() => navigate("/login")}

            className="primary-btn"

          >

            Get Started

          </button>



        </motion.div>


      }



    </motion.nav>

  );

}


export default LandingNavbar;