function RecentBeneficiaries({records=[]}){


return(

<div className="dashboard-panel">


<div className="section-heading">

<p>
RECENT RECORDS
</p>


<h2>
Beneficiary History
</h2>

</div>



<table className="beneficiary-table">


<thead>

<tr>

<th>Name</th>

<th>Age</th>

<th>Risk</th>

<th>Status</th>

</tr>

</thead>



<tbody>


{
records
.slice(0,5)
.map(
(item,index)=>(


<tr key={index}>


<td>
{item.name || "Unknown"}
</td>


<td>
{item.age || "-"}
</td>


<td>

<span className="risk-badge">

{item.risk_category}

</span>

</td>


<td>

Active

</td>


</tr>


)

)

}



</tbody>


</table>


</div>


)

}


export default RecentBeneficiaries;