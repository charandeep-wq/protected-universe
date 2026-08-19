import {
  AlertTriangle,
  CheckCircle,
  Utensils,
  Calendar,
  FileText
} from "lucide-react";


import "../../styles/risk-result.css";


function RiskResultCard({
  result
}){


const risk =
result?.risk_category || "Unknown";


const score =
result?.risk_score || 0;



const high =
risk.toLowerCase()
.includes("high");



return(


<div className="risk-container">


{/* HEADER */}

<div className="risk-header">


<div>


<p>
HEALTH ASSESSMENT REPORT
</p>


<h1>
Nutrition Risk Analysis
</h1>


</div>



<div
className={
high
?
"risk-high"
:
"risk-low"
}
>


{
high
?
<AlertTriangle/>
:
<CheckCircle/>
}


<strong>

{risk}

</strong>


</div>


</div>





{/* SCORE */}


<div className="risk-score">


<h2>

{score}%

</h2>


<span>
Risk Probability
</span>


</div>






{/* OBSERVATION */}


<div className="result-section">


<h3>
Clinical Observations
</h3>



<div className="observation-list">


<div>

<AlertTriangle/>

Low MUAC measurement

</div>



<div>

<AlertTriangle/>

Hemoglobin deficiency

</div>



<div>

<AlertTriangle/>

Low dietary diversity

</div>



</div>


</div>







{/* AI EXPLANATION */}


<div className="ai-box">


<h3>
AI Explanation
</h3>


<p>

The prediction model analyzed
growth indicators, nutritional
parameters and health information
to estimate malnutrition risk.

</p>


</div>








{/* FOOD */}



<div className="result-section">


<h3>
Recommended Nutrition
</h3>


<div className="food-recommend">


<span>
🥗 Ragi
</span>


<span>
🥚 Egg
</span>


<span>
🥬 Green Vegetables
</span>


<span>
🥜 Groundnut
</span>


</div>


</div>







{/* ACTION */}



<div className="intervention-box">


<div>

<Calendar/>

<strong>
Follow-up
</strong>


<p>
15 days after assessment
</p>


</div>




<div>

<FileText/>

<strong>
Report
</strong>


<p>
Generate PDF Report
</p>


</div>



</div>



</div>


)


}


export default RiskResultCard;