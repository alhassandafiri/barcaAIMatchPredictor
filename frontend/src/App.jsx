import { useState } from "react";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    Opponent_Code: 15,
    Venue_Code: 1,
    Form_Scored_L3: 6,
    Form_Conceded_L3: 3,
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const opponentNames = {
    0: "Alaves",
    1: "Almeria",
    2: "Ath Bilbao",
    3: "Ath Madrid",
    4: "Betis",
    5: "Cadiz",
    6: "Celta",
    7: "Eibar",
    8: "Elche",
    9: "Espanol",
    10: "Getafe",
    11: "Girona",
    12: "Granada",
    13: "Huesca",
    14: "Las Palmas",
    15: "Leganes",
    16: "Levante",
    17: "Mallorca",
    18: "Osasuna",
    19: "Oviedo",
    20: "Real Madrid",
    21: "Sevilla",
    22: "Sociedad",
    23: "Valencia",
    24: "Valladolid",
    25: "Vallecano",
    26: "Villarreal",
  };

  const handleChange = (e) => {
    const fieldName = e.target.name;

    const newValue = parseFloat(e.target.value);

    setFormData((prev) => ({
      ...prev,
      [fieldName]: newValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json()

      setPrediction(data.prediction)
    } catch (error) {
      console.error("Error: Error connecting to server", error)
      setPrediction("Error")
    } finally {
      setLoading(false)
    }
  };

  return (
      <main className="app-container">
        <header className="app-header">
          <h2>FC Barcelona AI Predictor</h2>
        </header>
  
        <form onSubmit={handleSubmit} className="predict-form">
          <div className="form-group">
            <label>Opponent</label>
            <select name="Opponent_Code" value={formData.Opponent_Code} onChange={handleChange} className="form-input">
              {Object.entries(opponentNames).map(([id, team]) => (
                <option key={id} value={id}>{team}</option>
              ))}
            </select>
          </div>
  
          <div className="form-group">
            <label>Venue</label>
            <select name="Venue_Code" value={formData.Venue_Code} onChange={handleChange} className="form-input">
              <option value={1}>Home</option>
              <option value={0}>Away</option>
            </select>
          </div>
  
          <div className="form-group">
            <label>Goals Scored (Last 3 Matches)</label>
            <input type="number" name="Form_Scored_L3" value={formData.Form_Scored_L3} onChange={handleChange} className="form-input" />
          </div>
  
          <div className="form-group">
            <label>Goals Conceded (Last 3 Matches)</label>
            <input type="number" name="Form_Conceded_L3" value={formData.Form_Conceded_L3} onChange={handleChange} className="form-input" />
          </div>
  
          <button name="submit" className="submit-btn" disabled={loading}>
            {loading ? "Consulting AI..." : "Predict Match Outcome"}
          </button>
        </form>
  
        {prediction && (
          <div className={`result-card ${prediction.toLowerCase()}`}>
            <h3>Result: {prediction}</h3>
          </div>
        )}
      </main>
    );
}

export default App;
