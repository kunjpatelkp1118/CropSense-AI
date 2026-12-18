# CropSense AI — Smart Farming & Crop Disease Diagnostics Platform

<p align="center">
  <strong>Full-Stack Precision Agriculture & Explainable Deep Learning Web Application</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-2E7D32?style=for-the-badge&logo=react" alt="React 18 + Vite" />
  <img src="https://img.shields.io/badge/Backend-Python%20Flask-1B5E20?style=for-the-badge&logo=flask" alt="Python Flask" />
  <img src="https://img.shields.io/badge/AI-TensorFlow%20%2F%20MobileNetV2-FF6F00?style=for-the-badge&logo=tensorflow" alt="TensorFlow" />
  <img src="https://img.shields.io/badge/Vision-OpenCV-0D47A1?style=for-the-badge&logo=opencv" alt="OpenCV" />
  <img src="https://img.shields.io/badge/Styling-Tailwind%20CSS-0288D1?style=for-the-badge&logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Database-SQLite-455A64?style=for-the-badge&logo=sqlite" alt="SQLite" />
</p>

---

## Overview

**CropSense AI** is an end-to-end smart farming web platform that combines deep learning computer vision, agronomic machine learning, multilingual accessibility, and an integrated agricultural marketplace into a single React + Flask application.

It empowers farmers to:
- **Diagnose crop diseases in real time** from leaf photos, batch uploads, webcam feeds, or drone/camera video streams.
- **Prevent false positives** on non-plant images using multi-stage Out-of-Distribution (OOD) rejection (HSV foliage gate, feature-level cosine centroid similarity, Mahalanobis distance validation, and confidence/entropy/margin thresholds).
- **Inspect AI explanations** via **Grad-CAM** attention heatmaps and export printable **PDF Crop Diagnostic & Prescription Sheets**.
- **Optimize farm planning** with KNN-based crop recommendations, hectare-scaled NPK fertilizer estimation, harvest countdowns, and yield analytics.
- **Access guidance in 9 languages** and diagnose common symptoms even without internet via the **Offline Symptom Wizard** and **Offline Assistant**.
- **Purchase matched treatments** directly from the integrated **E-Marketplace** and track orders end-to-end, backed by a role-based **Admin Control Panel**.

---

## Three-Tier System Architecture

```mermaid
flowchart LR
    subgraph UI["Presentation Layer • React 18 SPA (Port 5173)"]
        direction TB
        U1["Dashboard & 4-Zone Map"]
        U2["Image & Video CNN Diagnostics"]
        U3["Crop Recommender & NPK Tools"]
        U4["E-Marketplace, Offline & Admin"]
    end

    subgraph API["Application Logic Layer • Python Flask API (Port 5000)"]
        direction TB
        A1["flask_auth.py • Dual Auth & Roles"]
        A2["flask_ai_routes.py & ai_pipeline.py"]
        A3["OpenCV Frame Sampler & Grad-CAM"]
        A4["flask_market.py & flask_admin.py"]
    end

    subgraph DATA["Data & Model Persistence Layer"]
        direction TB
        D1["SQLite (database.db)"]
        D2["MobileNetV2 Weights (.h5 / .npz)"]
        D3["Crop_recommendation.csv & JSON Configs"]
    end

    UI -->|REST JSON & Multipart HTTP| API
    API -->|SQL Queries & TensorFlow Inference| DATA
```

1. **Presentation Layer (`React 18` + `Vite` + `Tailwind CSS` + `Zustand` + `Chart.js`):** Single-page application with Light/Dark themes, 9-language i18n, interactive 4-zone farm telemetry map, real-time diagnostic charts, and print-ready CSS prescription reports.
2. **Application Logic Layer (`Python Flask` REST API):** Modular Flask blueprints (`flask_auth.py`, `flask_ai_routes.py`, `flask_market.py`, `flask_admin.py`) serving deep learning inference, KNN crop recommendations, order/payment processing, and admin analytics.
3. **Data Persistence & Model Storage Layer (`SQLite` + `Keras H5` / `NPZ`):** Relational tables (`users`, `orders`, `payments`, `analyzed_media`) alongside trained MobileNetV2 weights (`crop_classifier.h5`, `disease_detector.h5` — generated locally via `ai_train_model.py`), feature centroids (`class_centroids.json`), and Mahalanobis validators (`crop_validators.npz` — generated via `generate_mahalanobis.py`).

---

## Multi-Stage AI Diagnostic Pipeline

Implemented in [`ai_pipeline.py`](ai_pipeline.py):

1. **HSV Foliage Pre-Filter:** Checks green-channel foliage dominance before deep inference to filter non-plant media early.
2. **Stage 1 — Crop Classification (`crop_classifier.h5`):** MobileNetV2 model trained across 6 categories: `maize`, `potato`, `rice`, `tomato`, `wheat`, and `others`.
3. **Multi-Layer OOD Rejection Gate:**
   - **Cosine Centroid Validation** (`class_centroids.json`) on `feature_bn` embeddings
   - **Mahalanobis Distance Gate** (`crop_validators.npz`) on global average pooled features
   - **Confidence, Entropy & Top-Margin Thresholds** (`inference_thresholds.json`)
4. **Stage 2 — Disease Detection (`disease_detector.h5`):** Classifies 35 mapped disease and healthy leaf classes (`class_mappings.json`) across Maize, Potato, Rice, Tomato, Wheat, and Non-Crop.
5. **Explainability & Video Sampling:** Generates **Grad-CAM** attention overlays (`gradcam_*.jpg`) for both single-image scans and OpenCV multi-frame video stream analysis.

---

## Datasets & Data Sources

The models and agronomic engine in CropSense AI were trained and evaluated using **77,818 leaf & non-crop images** sourced from Kaggle/PlantVillage agricultural repositories and **2,200 tabular soil/climate records**:

### 1. Multi-Crop Leaf Disease & OOD Image Dataset (`data/` — Excluded from Repo)

| Category | Classes | Training | Testing | Total | Kaggle / Primary Source |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Wheat** | 5 (`BlackPoint`, `FusariumFootRot`, `HealthyLeaf`, `LeafBlight`, `WheatBlast`) | 24,701 | 6,177 | 30,878 | [Kaggle — Wheat Plant Diseases](https://www.kaggle.com/datasets/kushagra3204/wheat-plant-diseases) / [Wheat Leaf Disease Search](https://www.kaggle.com/datasets?search=Wheat+Leaf+Disease+Dataset+BlackPoint+FusariumFootRot) |
| **Potato** | 7 (`Bacteria`, `Fungi`, `Healthy`, `Nematode`, `Pest`, `Phytopthora`, `Virus`) | 18,953 | 4,743 | 23,696 | [Mendeley DOI: 10.17632/ptz377bwb8.1](https://data.mendeley.com/datasets/ptz377bwb8/1) • [Kaggle Mirror Search](https://www.kaggle.com/datasets?search=Potato+Leaf+Disease+Dataset+Uncontrolled+Environment) |
| **Tomato** | 10 (Bacterial Spot, Early/Late Blight, Leaf Mold, Septoria, Spider Mites, Target Spot, Mosaic/TYLCV, Healthy) | 10,461 | 2,622 | 13,083 | [Kaggle — Tomato Leaf Disease Detection (`kaustubhb999/tomatoleaf`)](https://www.kaggle.com/datasets/kaustubhb999/tomatoleaf) |
| **Rice** | 8 (`Bacterial Leaf Blight`, `Brown Spot`, `Healthy`, `Leaf Blast`, `Leaf scald`, `Narrow Brown Leaf Spot`, `Rice Hispa`, `Sheath Blight`) | 4,148 | 1,040 | 5,188 | [Kaggle — Rice Leaf Spot Disease Dataset](https://www.kaggle.com/datasets/hadiurrahmannabil/rice-leaf-spot-disease-annotated-dataset) • [8-Class Rice Search](https://www.kaggle.com/datasets?search=Rice+Leaf+Disease+Sheath+Blight+Rice+Hispa) |
| **Maize** | 4 (`Blight`, `Common_Rust`, `Gray_Leaf_Spot`, `Healthy`) | 1,058 | 3,315 | 4,373 | [Kaggle — Corn or Maize Leaf Disease (`smaranjitghose`)](https://www.kaggle.com/datasets/smaranjitghose/corn-or-maize-leaf-disease-dataset) |
| **Others (Non-Crop)** | 1 (`non_crop` — OOD negative samples) | 500 | 100 | 600 | Custom negative / non-plant OOD sample collection |
| **Total** | **35 Classes** | **59,821** | **17,997** | **77,818** | — |

### 2. Agronomic Crop Recommendation Dataset (`Crop_recommendation.csv`)
- **Source:** [Kaggle — Crop Recommendation Dataset (`atharvaingle/crop-recommendation-dataset`)](https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset) (`N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`, `label`), extended locally with **`soilType`** (`Loamy`, `Clay`, `Sandy`, `Silt`) and **`season`** (`Kharif`, `Rabi`, `Zaid`) columns.
- **Size:** **2,200 labeled samples** across **22 crops** (`apple`, `banana`, `blackgram`, `chickpea`, `coconut`, `coffee`, `cotton`, `grapes`, `jute`, `kidneybeans`, `lentil`, `maize`, `mango`, `mothbeans`, `mungbean`, `muskmelon`, `orange`, `papaya`, `pigeonpeas`, `pomegranate`, `rice`, `watermelon`).

---

## Core Modules & Features

- **Dual Authentication & Role-Based Access (`/login`):** Register with auto-generated Farmer ID (`CS-XXXXX`), sign in via Email or Farmer ID, and route dynamically between Farmer and Admin views.
- **Smart Farm Dashboard (`/`):** Live soil moisture, temperature, wind speed, and crop status KPIs; interactive 4-zone satellite map (`Zone A`–`Zone D`); real-time alerts and multilingual switching.
- **Image Analysis — CNN (`/analysis/image`):** Single/batch leaf upload or live laptop camera capture, bounding-box & Grad-CAM **Attention Map** toggle, confidence breakdown chart, **Print Report** (PDF prescription sheet), and one-click **Shop treatment** deep-link.
- **Video Stream Analysis (`/analysis/video`):** OpenCV frame sampling for drone/moving camera footage or real-time webcam scanning, temporal aggregation, Grad-CAM frame heatmap, PDF export, and treatment link.
- **Crop Recommendation AI (`/tools/recommendation`):** K-Nearest Neighbors (`CropRecommender` on `Crop_recommendation.csv`) matching soil N-P-K, temperature, humidity, pH, rainfall, soil type, and season to crop yield & growth cycle insights.
- **Fertilizer Estimator (`/tools/fertilizer`):** Dynamic hectare-scaled NPK dosage calculator with interactive Chart.js doughnut breakdown.
- **Harvest Countdown (`/tools/harvest`):** Crop growth stage timeline, weather advisories, and stage-by-stage soil, irrigation, nutrient, protection, and harvest plans.
- **Analytics & Reports (`/analytics`):** Expected vs. Actual Yield bar chart, Soil Health radar chart, recent AI predictions table, and printable farm report export.
- **E-Marketplace, Checkout & Orders (`/marketplace/*`):** Category filtering (`Seeds`, `Fertilizers`, `Farmer Equipment`, `Treatments`), diagnosis-linked search, floating cart, quantity controls, billing form, UPI / 3D Card / COD checkout, and live shipment tracking in **My Orders**.
- **Offline Assistance (`/offline` & Symptom Wizard):** Zero-internet cached farm Q&A assistant and local crop symptom decision wizard.
- **Admin Control Panel (`/admin`):** Total ledger revenue, scanned media count, pending shipment metrics, live order status updates (`Placed` → `Processing` → `Shipped` → `Delivered`), AI diagnostic audit logs, payments ledger, and farmer registry.
- **9-Language Support:** English (`EN`), Español (`ES`), हिंदी (`HI`), తెలుగు (`TE`), தமிழ் (`TA`), বাংলা (`BN`), मराठी (`MR`), ગુજરાતી (`GU`), and ಕನ್ನಡ (`KN`).

---

## Project Structure

```text
CropSense_AI/
├── flask_app.py                  # Flask server entry point & SQLite DB initialization
├── flask_auth.py                 # Dual-auth registration & login routes (/api/auth/*)
├── flask_ai_routes.py            # AI inference & KNN recommender routes (/api/ai/*)
├── flask_market.py               # E-Marketplace orders & payments routes (/api/market/*)
├── flask_admin.py                # Admin stats, order status & audit routes (/api/admin/*)
├── ai_pipeline.py                # 2-stage MobileNetV2 + OOD rejection + Grad-CAM + OpenCV
├── ai_train_model.py             # Model training script
├── evaluate.py                   # Model evaluation utilities
├── generate_centroids.py         # Cosine feature centroid generator
├── generate_mahalanobis.py       # Mahalanobis precision matrix generator
├── generate_dataset_videos.py    # Sample disease video builder
├── Crop_recommendation.csv       # Agronomic dataset for KNN crop recommender
├── class_mappings.json           # Crop & disease label mappings
├── inference_thresholds.json     # Confidence, entropy & margin rejection thresholds
├── class_centroids.json          # Feature centroids for OOD rejection
├── config.json                   # App & pipeline configuration
├── requirements.txt              # Core Flask backend dependencies
├── package.json                  # React + Vite + Tailwind frontend dependencies
├── run_cropsense.bat             # Windows dual-server launcher
├── public/images/products/       # Agro-marketplace product imagery
└── src/
    ├── App.jsx                   # Router & Protected/Admin route guards
    ├── store/useAppStore.js      # Zustand global store (auth, cart, zones, theme, i18n)
    ├── utils/                    # API client, translations & disease-to-product mapping
    ├── components/               # Navbar, Sidebar, DashboardLayout, GlassCard, Loaders
    └── pages/                    # Dashboard, ImageAnalysis, VideoAnalysis, CropRecommendation,
                                  # FertilizerEstimator, HarvestCountdown, Analytics, Shop,
                                  # Checkout, Orders, OfflineAssistance, Settings, AdminPanel
```

---

## Getting Started

### Prerequisites
- **Python 3.10+** (3.11 recommended)
- **Node.js 18+** & **npm**

### 1. Backend Setup (Flask + AI Pipeline)
```bash
# Install core backend dependencies
pip install -r requirements.txt

# Install AI / computer vision packages used by ai_pipeline.py
pip install tensorflow opencv-python pillow

# Start the Flask API server (http://localhost:5000)
python flask_app.py
```

### 2. Frontend Setup (React + Vite)
In a separate terminal:
```bash
# Install frontend packages
npm install

# Start the Vite dev server (http://localhost:5173)
npm run dev
```

### Quick Launch on Windows
Alternatively, double-click **`run_cropsense.bat`** to start both the Flask backend (`5000`) and Vite frontend (`5173`) and open the app automatically in your browser.

---

## Demo Credentials

- **Farmer Account:** Click **Register your farm** on `/login` to auto-generate a unique Farmer ID (`CS-XXXXX`), or log in with any registered farmer email/ID.
- **Admin Account (for testing `/admin`):**
  - **Email / Farmer ID:** `admin@cropsense.ai` (or `CS-ADMIN`)
  - **Password:** `admin123`

---

## Key API Endpoints

| Blueprint | Endpoint | Method | Description |
| :--- | :--- | :--- | :--- |
| Health | `/api/health` | `GET` | Backend & SQLite status check |
| Auth | `/api/auth/register` | `POST` | Register farmer & generate `CS-XXXXX` ID |
| Auth | `/api/auth/login` | `POST` | Authenticate via Email or Farmer ID |
| AI | `/api/ai/analyze` | `POST` | Run image/video CNN + OOD + Grad-CAM pipeline |
| AI | `/api/ai/recommend` | `POST` | Run KNN crop recommendation from soil/climate inputs |
| Market | `/api/market/order` | `POST` | Create order & record payment transaction |
| Market | `/api/market/orders` | `GET` | Fetch order history |
| Admin | `/api/admin/stats` | `GET` | Fetch ledger revenue, media count & pending orders |
| Admin | `/api/admin/data` | `GET` | Fetch orders, AI logs, payments & farmer registry |
| Admin | `/api/admin/order/status` | `POST` | Update shipment tracking status |
