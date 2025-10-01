"""
Flask Backend API
Provides endpoints for patient data handling.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
import joblib
import json
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import tensorflow as tf
from tensorflow.keras.models import Sequential, load_model, Model
from tensorflow.keras.layers import Dense, Dropout, Input, Conv1D, MaxPooling1D, Flatten, LSTM
from tensorflow.keras.callbacks import EarlyStopping
from tensorflow.keras.optimizers import Adam

# Initialize Flask app
app = Flask(__name__)

# API routes defined below
CORS(app)  # Enable CORS for all routes

# Directory for saving models
MODEL_DIR = 'models'
os.makedirs(MODEL_DIR, exist_ok=True)

# Initialize global variables
model = None
scaler = None
trained = False

# Ensemble model with CNN and LSTM components
def create_ensemble_model(input_shape):
    # CNN Model
    cnn_input = Input(shape=input_shape)
    cnn = Conv1D(filters=64, kernel_size=3, activation='relu')(cnn_input)
    cnn = MaxPooling1D(pool_size=2)(cnn)
    cnn = Conv1D(filters=128, kernel_size=3, activation='relu')(cnn)
    cnn = MaxPooling1D(pool_size=2)(cnn)
    cnn = Flatten()(cnn)
    cnn = Dense(100, activation='relu')(cnn)
    cnn = Dropout(0.3)(cnn)
    
    # LSTM Model
    lstm_input = Input(shape=input_shape)
    lstm = LSTM(64, return_sequences=True)(lstm_input)
    lstm = LSTM(32)(lstm)
    lstm = Dense(100, activation='relu')(lstm)
    lstm = Dropout(0.3)(lstm)
    
    # Combine models
    combined = tf.keras.layers.concatenate([cnn, lstm])
    
    # Output layer
    output = Dense(64, activation='relu')(combined)
    output = Dense(1, activation='sigmoid')(output)
    
    # Create model
    model = Model(inputs=[cnn_input, lstm_input], outputs=output)
    model.compile(
        optimizer=Adam(learning_rate=0.001),
        loss='binary_crossentropy',
        metrics=['accuracy']
    )
    
    return model

def preprocess_data(df):
    # Extract features and target
    X = df.drop(['Patient_ID', 'Target'], axis=1, errors='ignore').values
    if 'Target' in df.columns:
        y = df['Target'].values
    else:
        y = None
    
    # Reshape for CNN and LSTM (samples, timesteps, features)
    X_reshaped = X.reshape(X.shape[0], 100, 1)  # Assuming 100 ECG features
    
    return X_reshaped, y

def train_model(data_file):
    global model, scaler, trained
    
    # Load data
    df = pd.read_csv(data_file)
    
    # For training data, we'll create a target column based on a simple rule
    # In a real application, this would be based on actual labeled data
    # Here, for simulation, we'll use a formula based on the ECG values
    if 'Target' not in df.columns:
        # Create a target (arrhythmia=1, normal=0) based on RR_interval and ECG patterns
        # This is a simplified approach for demonstration
        df['Target'] = (
            (df['RR_interval'] > df['RR_interval'].median()) & 
            (df.filter(like='ECG').std(axis=1) > df.filter(like='ECG').std(axis=1).median())
        ).astype(int)
    
    # Preprocess data
    X, y = preprocess_data(df)
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Create and train model
    input_shape = (100, 1)  # Assuming 100 ECG features
    model = create_ensemble_model(input_shape)
    
    # Train model
    early_stopping = EarlyStopping(
        monitor='val_loss',
        patience=10,
        restore_best_weights=True
    )
    
    model.fit(
        [X_train, X_train],  # Same input for both branches
        y_train,
        epochs=50,
        batch_size=32,
        validation_split=0.2,
        callbacks=[early_stopping],
        verbose=1
    )
    
    # Evaluate model
    y_pred_proba = model.predict([X_test, X_test])
    y_pred = (y_pred_proba > 0.5).astype(int).flatten()
    
    # Calculate metrics
    acc = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred)
    recall = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred).tolist()
    
    # Save model
    model.save(os.path.join(MODEL_DIR, 'ensemble_model.h5'))
    
    trained = True
    
    # Return metrics
    metrics = {
        'accuracy': float(acc),
        'precision': float(precision),
        'recall': float(recall),
        'f1_score': float(f1),
        'confusion_matrix': {
            'true_positive': cm[1][1],
            'false_positive': cm[0][1],
            'true_negative': cm[0][0],
            'false_negative': cm[1][0]
        }
    }
    
    return metrics

def predict(data_file):
    global model, trained
    
    # Check if model is trained
    if not trained:
        if os.path.exists(os.path.join(MODEL_DIR, 'ensemble_model.h5')):
            model = load_model(os.path.join(MODEL_DIR, 'ensemble_model.h5'))
            trained = True
        else:
            return {"error": "Model is not trained yet"}
    
    # Load data
    df = pd.read_csv(data_file)
    
    # Preprocess data
    X, _ = preprocess_data(df)
    
    # Make predictions
    y_pred_proba = model.predict([X, X])
    y_pred = (y_pred_proba > 0.5).astype(int).flatten()
    
    # Prepare results
    patient_ids = df['Patient_ID'].values if 'Patient_ID' in df.columns else [f'P{i+1:04d}' for i in range(len(y_pred))]
    
    results = []
    for i, (patient_id, pred, pred_proba) in enumerate(zip(patient_ids, y_pred, y_pred_proba.flatten())):
        results.append({
            'id': patient_id,
            'prediction': 'Arrhythmia' if pred == 1 else 'Normal',
            'confidence': float(pred_proba if pred == 1 else 1 - pred_proba)
        })
    
    return results

# Routes
@app.route('/train', methods=['POST'])
def train_endpoint():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    # Save file temporarily
    temp_file = 'temp_train.csv'
    file.save(temp_file)
    
    try:
        # Train model
        metrics = train_model(temp_file)
        return jsonify({"success": True, "metrics": metrics})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        # Clean up
        if os.path.exists(temp_file):
            os.remove(temp_file)

@app.route('/predict', methods=['POST'])
def predict_endpoint():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    # Save file temporarily
    temp_file = 'temp_predict.csv'
    file.save(temp_file)
    
    try:
        # Make predictions
        results = predict(temp_file)
        return jsonify({"success": True, "predictions": results})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        # Clean up
        if os.path.exists(temp_file):
            os.remove(temp_file)

@app.route('/status', methods=['GET'])
def status():
    return jsonify({
        "model_trained": trained,
        "model_file_exists": os.path.exists(os.path.join(MODEL_DIR, 'ensemble_model.h5'))
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)