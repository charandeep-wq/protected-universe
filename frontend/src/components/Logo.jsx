import {
  Activity,
  HeartPulse,
} from "lucide-react";


function Logo({
  light = false,
}) {

  return (

    <div className="app-logo">

      <div
        className={
          light
            ? "logo-icon light"
            : "logo-icon"
        }
      >

        <HeartPulse 
          size={28}
          strokeWidth={2.5}
        />

      </div>


      <div className="logo-content">

        <h2>
          NutriMap
        </h2>


        <p>
          Malnutrition Risk Mapping
        </p>


      </div>


    </div>

  );

}


export default Logo;