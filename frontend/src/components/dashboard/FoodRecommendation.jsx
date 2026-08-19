import {
 Apple,
 MapPin,
 ShieldCheck
} from "lucide-react";


import nutritionData 
from "../../data/nutritionData";


import "../../styles/foodRecommendation.css";



function FoodRecommendation({

state="Karnataka",

category="child",

risk="High"

}){


const foods =
nutritionData[state]?.[category]
||
nutritionData[state]?.default;



return(


<div className="food-recommend-card">


<div className="food-title">


<Apple size={30}/>


<div>

<p>
PERSONALIZED NUTRITION PLAN
</p>


<h2>
Recommended Food
</h2>


</div>


</div>





<div className="recommend-info">


<div>

<MapPin size={18}/>

{state}


</div>


<div>

<ShieldCheck size={18}/>

Risk Level:
{risk}

</div>


</div>






<div className="food-list">


{
foods.map(
(food,index)=>(


<div
className="food-box"
key={index}
>


<h3>

🍎 {food.food}

</h3>


<p>

{food.benefit}

</p>


</div>


)

)

}



</div>



</div>


)


}


export default FoodRecommendation;