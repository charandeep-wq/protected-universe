function StatCard({
  icon,
  title,
  value,
  description,
  type,
}) {

  return (

    <div className="stat-card">

      <div className={`stat-card-icon ${type}`}>
        {icon}
      </div>


      <div>

        <p>
          {title}
        </p>


        <h2>
          {value}
        </h2>


        <span>
          {description}
        </span>

      </div>

    </div>

  );
}


export default StatCard;