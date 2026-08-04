import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import {
  useEffect,
  useState
} from "react";

import "../styles/Form.css";


function PredictionHistory() {
  const [records,setRecords] = useState([]);

const [loading,setLoading] = useState(true);


useEffect(()=>{

  const fetchHistory = async()=>{

    try{

      const token =
        localStorage.getItem(
          "malnutrition_token"
        );


      const response =
        await fetch(
          "http://localhost:9099/predictions",
          {
            headers:{
              Authorization:
              `Bearer ${token}`
            }
          }
        );


      const data =
        await response.json();


      if(data.success){

        setRecords(
          data.records
        );

      }


    }
    catch(error){

      console.error(
        "History loading error",
        error
      );

    }
    finally{

      setLoading(false);

    }

  };


  fetchHistory();


},[]);
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Prediction History"
          description="Review previous malnutrition-risk predictions and interventions."
        />

        <div className="table-card">
          <div className="table-header">
            <div>
              <p>
                PREDICTION
                RECORDS
              </p>

              <h2>
                Recent
                Assessments
              </h2>
            </div>

            <input
              placeholder="Search child..."
            />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>
                    Child ID
                  </th>

                  <th>
                    Child Name
                  </th>

                  <th>
                    Date
                  </th>

                  <th>
                    Risk
                  </th>

                  <th>
  Intervention
</th>

<th>
  Confidence
</th>
                </tr>
              </thead>

              
                
<tbody>

{
loading ?

(
<tr>
<td colSpan="6">
Loading records...
</td>
</tr>
)

:

records.length === 0 ?

(
<tr>
<td colSpan="5">
No prediction records found.
</td>
</tr>
)

:

records.map(
(record)=>(

<tr
key={
record.id
}
>

<td>
{
record.case_id
?
record.case_id.substring(0,8)
:
"N/A"
}
</td>


<td>
-
</td>


<td>
{
record.created_at
?
new Date(
record.created_at
).toLocaleDateString(
"en-IN"
)
:
"N/A"
}
</td>


<td>

<span
className={
`risk-badge ${
record.risk_category
?
record.risk_category
.toLowerCase()
.replaceAll(
" ",
"-"
)
:
"unknown"
}`
}
>
{
record.risk_category || "Unknown"
}
</span>
</td>


<td>
{
record.intervention
}
</td>
<td>
{
record.confidence
?
`${record.confidence}%`
:
"N/A"
}
</td>


</tr>

)

)

}

</tbody></table>
          </div>
        </div>
      </main>
    </div>
  );
}

export default PredictionHistory;