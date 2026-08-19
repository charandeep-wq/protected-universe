import {
 Apple,
 MapPin
} from "lucide-react";


import "../../styles/nutrition.css";


function NutritionRecommendation(){


return(

<div className="nutrition-card">


<div className="nutrition-header">


<Apple size={28}/>


<div>

<p>
LOCAL FOOD RECOMMENDATION
</p>

<h2>
Karnataka Nutrition Plan
</h2>


</div>


</div>



<div className="food-grid">


<div className="food-item">

<h3>
🌾 Ragi
</h3>

<p>
Rich calcium source for growth
</p>

</div>



<div className="food-item">

<h3>
🥜 Groundnut
</h3>

<p>
Protein and healthy fats
</p>

</div>



<div className="food-item">

<h3>
🥬 Green Leafy Vegetables
</h3>

<p>
Iron and micronutrients
</p>

</div>



<div className="food-item">

<h3>
🥚 Egg
</h3>

<p>
High quality protein
</p>

</div>



</div>


<div className="location-tag">

<MapPin size={16}/>

Based on State and District nutrition data


</div>


</div>


)

}


export default NutritionRecommendation;