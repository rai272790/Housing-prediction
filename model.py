import pandas as pd
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d import Axes3D
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import json

data = pd.read_csv(r"C:\Users\Ronit\Desktop\housing model\Housing.csv")


data.fillna(data.median(numeric_only=True), inplace=True)
data.drop(columns=['id'], errors='ignore', inplace=True)


print("Columns in dataset:", data.columns)


desired_features = ['bedrooms', 'bathrooms', 'sqft_living']
features = [col for col in desired_features if col in data.columns]

if len(features) == 0:
    raise ValueError("None of the desired features exist in the dataset")

print(f"Using features: {features}")
X = data[features]
y = data['price']


X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

lr = LinearRegression()
lr.fit(X_train, y_train)


y_pred = lr.predict(X_test)


mae = mean_absolute_error(y_test, y_pred)
rmse = np.sqrt(mean_squared_error(y_test, y_pred))

print(f"Linear Regression MAE: {mae:.2f}")
print(f"Linear Regression RMSE: {rmse:.2f}")
print(f"R-squared Score: {lr.score(X_test, y_test):.4f}")

single_feature = 'sqft_living' if 'sqft_living' in features else features[0]
print(f"\nCreating 2D plot for feature: {single_feature}")

X_sf = X[[single_feature]]

X_sf_train, X_sf_test, y_sf_train, y_sf_test = train_test_split(
    X_sf, y, test_size=0.2, random_state=42
)

lr_sf = LinearRegression()
lr_sf.fit(X_sf_train, y_sf_train)
y_sf_pred = lr_sf.predict(X_sf_test)

plt.figure(figsize=(8, 5))
plt.scatter(X_sf_test, y_sf_test, color='blue', alpha=0.5, label='Actual Prices', s=20)

sorted_indices = X_sf_test.values.flatten().argsort()
X_sf_test_sorted = X_sf_test.iloc[sorted_indices]
y_sf_pred_sorted = y_sf_pred[sorted_indices]
plt.plot(X_sf_test_sorted, y_sf_pred_sorted, color='red', linewidth=2, label='Regression Line')
plt.xlabel(single_feature)
plt.ylabel("Price")
plt.title(f"Linear Regression: {single_feature} vs Price")
plt.legend()
plt.grid(True, alpha=0.3)
plt.show()

if len(features) >= 2:
    fig = plt.figure(figsize=(12, 8))
    ax = fig.add_subplot(111, projection='3d')
    
 
    feat1 = features[0]
    feat2 = features[1]
    
    X1 = X_test[feat1]   
    X2 = X_test[feat2]   
    Y_actual = y_test    
    
    
    x1_grid, x2_grid = np.meshgrid(
        np.linspace(X1.min(), X1.max(), 20),
        np.linspace(X2.min(), X2.max(), 20)
    )
    

    if len(features) == 3:
        
        feat3 = features[2]
        feat3_mean = X_test[feat3].mean()
        
        plane_features = np.column_stack([
            x1_grid.ravel(),
            x2_grid.ravel(),
            np.full(x1_grid.ravel().shape, feat3_mean)
        ])
        Z_pred_grid = lr.predict(plane_features).reshape(x1_grid.shape)
    else:
        
        plane_features = np.column_stack([x1_grid.ravel(), x2_grid.ravel()])
        Z_pred_grid = lr.predict(plane_features).reshape(x1_grid.shape)
    
    
    scatter = ax.scatter(X1, X2, Y_actual, 
                        c=Y_actual, cmap='viridis', 
                        alpha=0.7, label='Actual Prices',
                        s=30, edgecolor='k', linewidth=0.5)
    

    surf = ax.plot_surface(x1_grid, x2_grid, Z_pred_grid, 
                          color='red', alpha=0.3, label='Regression Plane')
    
    
    from matplotlib.patches import Patch
    from mpl_toolkits.mplot3d.art3d import Poly3DCollection
    proxy = Poly3DCollection(np.array([[[0,0,0]]]), facecolor='red', alpha=0.3)
    proxy.set_edgecolor('red')
    
    ax.set_xlabel(feat1)
    ax.set_ylabel(feat2)
    ax.set_zlabel('Price')
    ax.set_title(f'3D Linear Regression: {feat1} & {feat2} vs Price')
    
    
    fig.colorbar(scatter, ax=ax, shrink=0.5, aspect=5, label='Price')
    
    
    ax.legend([proxy, scatter], ['Regression Plane', 'Actual Prices'])
    
    plt.show()
else:
    print(f"\nCannot create 3D plot. Need at least 2 features, but only have {len(features)}.")
    app = Flask(__name__)
CORS(app)  


try:
    model = joblib.load('housing_model.pkl')
    scaler = joblib.load('scaler.pkl')
    with open('feature_info.json', 'r') as f:
        feature_info = json.load(f)
    print("Model loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None
    scaler = None
    feature_info = None

@app.route('/predict', methods=['POST'])
def predict():
    try:
        
        data = request.json
        
        
        features = feature_info['features']
        input_data = [data.get(feature, 0) for feature in features]
        
        
        input_scaled = scaler.transform([input_data])
        
        
        prediction = model.predict(input_scaled)[0]
        
        
        confidence = min(95, max(70, 100 - abs(prediction * 0.000001)))
        
        return jsonify({
            'success': True,
            'predicted_price': float(prediction),
            'confidence': round(confidence, 1),
            'features_used': features,
            'input_values': data
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

@app.route('/feature_info', methods=['GET'])
def get_feature_info():
    if feature_info:
        return jsonify(feature_info)
    else:
        return jsonify({'error': 'Feature info not available'}), 404

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'model_loaded': model is not None})

if __name__ == '__main__':
    app.run(debug=True, port=5000)