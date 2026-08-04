import {
  useState,
} from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import {
  registerChild,
} from "../api/api";

import "../styles/Form.css";

function ChildRegistration() {
  const [
    form,
    setForm,
  ] = useState({
    childName: "",
    age: "",
    gender: "",
    weight: "",
    height: "",
    motherName: "",
    phone: "",
    location: "",
  });

  const [
    message,
    setMessage,
  ] = useState("");

  const handleChange =
    (event) => {
      setForm({
        ...form,

        [
          event.target
            .name
        ]:
          event.target
            .value,
      });
    };

  const handleSubmit =
    async (
      event
    ) => {
      event.preventDefault();

      const response =
        await registerChild(
          form
        );

      setMessage(
        response.message
      );

      setForm({
        childName: "",
        age: "",
        gender: "",
        weight: "",
        height: "",
        motherName: "",
        phone: "",
        location: "",
      });
    };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Child Registration"
          description="Register child and family information for nutritional assessment."
        />

        <div className="form-page-card">
          <div className="form-title">
            <p>
              CHILD HEALTH
              RECORD
            </p>

            <h2>
              Register New
              Child
            </h2>
          </div>

          <form
            className="professional-form"
            onSubmit={
              handleSubmit
            }
          >
            <div className="form-grid">
              <div>
                <label>
                  Child Name
                </label>

                <input
                  name="childName"
                  value={
                    form.childName
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>

              <div>
                <label>
                  Age in Months
                </label>

                <input
                  type="number"
                  name="age"
                  value={
                    form.age
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>

              <div>
                <label>
                  Gender
                </label>

                <select
                  name="gender"
                  value={
                    form.gender
                  }
                  onChange={
                    handleChange
                  }
                  required
                >
                  <option value="">
                    Select
                    gender
                  </option>

                  <option>
                    Male
                  </option>

                  <option>
                    Female
                  </option>

                  <option>
                    Other
                  </option>
                </select>
              </div>

              <div>
                <label>
                  Weight (kg)
                </label>

                <input
                  type="number"
                  step="0.1"
                  name="weight"
                  value={
                    form.weight
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>

              <div>
                <label>
                  Height (cm)
                </label>

                <input
                  type="number"
                  step="0.1"
                  name="height"
                  value={
                    form.height
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>

              <div>
                <label>
                  Mother/Guardian
                  Name
                </label>

                <input
                  name="motherName"
                  value={
                    form.motherName
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>

              <div>
                <label>
                  Contact Number
                </label>

                <input
                  name="phone"
                  maxLength="10"
                  value={
                    form.phone
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>

              <div>
                <label>
                  Location
                </label>

                <input
                  name="location"
                  value={
                    form.location
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>
            </div>

            {message && (
              <div className="success-message">
                {message}
              </div>
            )}

            <button className="form-submit">
              Register Child
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default ChildRegistration;