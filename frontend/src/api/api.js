const API_BASE_URL =
  "http://127.0.0.1:8000";

export async function loginUser(
  loginData
) {
  /*
    Later:

    return fetch(
      `${API_BASE_URL}/login`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(
          loginData
        ),
      }
    );
  */

  return {
    success: true,
    message:
      "Login successful",
  };
}

export async function predictRisk(
  childData
) {
  /*
    Later:

    const response = await fetch(
      `${API_BASE_URL}/predict`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(
          childData
        ),
      }
    );

    return response.json();
  */

  const weight =
    Number(childData.weight);

  const height =
    Number(childData.height);

  let risk = "Low Risk";
  let percentage = 18;
  let intervention =
    "Continue growth monitoring and provide nutrition education.";

  if (
    weight < 8 ||
    height < 70
  ) {
    risk = "High Risk";
    percentage = 76;

    intervention =
      "Immediate healthcare assessment, nutrition counselling, and therapeutic feeding support.";
  } else if (
    weight < 12 ||
    height < 90
  ) {
    risk = "Moderate Risk";
    percentage = 48;

    intervention =
      "Provide supplementary nutrition and monitor growth regularly.";
  }

  return {
    risk,
    percentage,
    intervention,
  };
}

export async function registerChild(
  childData
) {
  console.log(
    "Child data:",
    childData
  );

  return {
    success: true,
    message:
      "Child registered successfully",
  };
}

export {
  API_BASE_URL,
};