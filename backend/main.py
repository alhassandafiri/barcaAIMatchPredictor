import joblib
import pandas as pd

from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from contextlib import asynccontextmanager
from pydantic import BaseModel


app_state = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Loading Model...")
    try:
        app_state['model'] = joblib.load("barca_random_forest.pkl")
        print("Model loaded successfully.")

    except FileNotFoundError:
        print("Error: Model file not found.")
        app_state['model'] = None
    except Exception as e:
        print(f"Error loading model suring startup: {e}")
        app_state['model'] = None
    yield
    print("Application Shutdown: Cleaning up resources..")
    app_state.clear()

app = FastAPI(lifespan = lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

class MatchInput(BaseModel):
    Opponent_Code: int
    Venue_Code: int
    Form_Scored_L3: float
    Form_Conceded_L3: float


@app.post("/predict")
async def predict_match(data: MatchInput):
    model = app_state.get('model')

    if model is None:
        raise HTTPException(
            status_code = 503, 
            detail = "Model is not available"
            )
    
    prediction = model.predict(pd.DataFrame([data.model_dump()]))

    RESULTS = {
        0: "Loss",
        1: "Draw",
        2: "Win"
    }
    
    return {
        "prediction": RESULTS[int(prediction[0])]
    }