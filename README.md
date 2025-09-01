# Intelligent Rental Recommendation System

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-18.0+-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.9+-blue.svg)](https://www.typescriptlang.org/)
[![Flask](https://img.shields.io/badge/Flask-2.3+-green.svg)](https://flask.palletsprojects.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📖 Overview

The Intelligent Rental Recommendation System is a comprehensive platform that leverages Multi-Criteria Decision Making (MCDM) algorithms to help users find the most suitable rental properties. The system integrates data from multiple sources, applies advanced algorithms, and provides intuitive visualizations to support informed decision-making.

## ✨ Key Features

### 🎯 Multi-Criteria Decision Making
- **TOPSIS Algorithm**: Technique for Order Preference by Similarity to an Ideal Solution
- **AHP Algorithm**: Analytic Hierarchy Process for weight determination
- **ELECTRE Algorithm**: Elimination and Choice Translating Reality
- **Pareto Analysis**: Multi-objective optimization with non-dominated solutions

### 🏠 Smart Property Recommendations
- Personalized recommendations based on user preferences
- Dynamic weight allocation for different criteria
- Real-time scoring and ranking of properties
- Algorithm comparison and analysis

### 📊 Advanced Data Visualization
- **Radar Charts**: Multi-dimensional property score comparison
- **Parallel Coordinates**: Multi-criteria data relationships
- **Heatmaps**: Regional price distribution analysis
- **Bar/Pie Charts**: Statistical data representation
- **Scatter Plots**: Price-area correlation analysis
- **Box Plots**: Statistical distribution visualization

### 🗺️ Interactive Maps
- City-based property distribution maps
- Interactive markers with detailed property information
- Administrative boundary visualization
- Cross-navigation between list and map views

### 🔄 Real-time Data Management
- Multi-source data crawling (Beike, Lianjia, etc.)
- Automatic data deduplication and cleaning
- Real-time data updates and synchronization
- Data quality assessment and scoring

### 🌐 Internationalization
- Complete Chinese and English language support
- Dynamic language switching
- Localized content and interfaces

## 🏗️ System Architecture

### Frontend (React + TypeScript)
```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/              # Main application pages
│   ├── services/           # API service layer
│   ├── utils/              # Utility functions
│   ├── i18n/               # Internationalization
│   └── types/              # TypeScript type definitions
├── public/                 # Static assets
└── package.json           # Dependencies and scripts
```

### Backend (Python + Flask)
```
backend/
├── app/
│   ├── api/               # RESTful API endpoints
│   ├── models/            # Data models
│   └── services/          # Business logic services
├── algorithms/            # MCDM algorithm implementations
├── crawlers/              # Data collection modules
├── utils/                 # Utility functions
└── requirements.txt       # Python dependencies
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher)
- **Python** (3.8 or higher)
- **npm** or **yarn**
- **pip**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/shb3174981178/cs-project.git
   cd intelligent-rental-recommendation
   ```

2. **Backend Setup**
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/api/docs

## 📋 Core Functionality

### 1. Property Recommendation Engine
The system uses sophisticated MCDM algorithms to evaluate and rank rental properties based on multiple criteria:

- **Price Analysis**: Cost-effectiveness evaluation
- **Location Assessment**: Transportation and accessibility scoring
- **Property Features**: Size, layout, and amenities analysis
- **Environmental Factors**: Surrounding facilities and quality of life
- **User Preferences**: Personalized weight allocation

### 2. Data Processing Pipeline
```
Data Collection → Cleaning → Feature Engineering → Algorithm Processing → Recommendation Generation
```

- **Multi-source Data Integration**: Combines data from various rental platforms
- **Intelligent Deduplication**: Identifies and merges duplicate listings
- **Quality Assessment**: Evaluates data completeness and reliability
- **Feature Extraction**: Calculates derived metrics and scores

### 3. Interactive User Interface
- **Responsive Design**: Works seamlessly across devices
- **Real-time Updates**: Dynamic data refresh and synchronization
- **Intuitive Navigation**: Easy-to-use interface with clear workflows
- **Advanced Filtering**: Multi-dimensional search and filtering capabilities

## 🛠️ Technology Stack

### Frontend Technologies
- **React 18**: Modern UI framework with hooks and functional components
- **TypeScript**: Type-safe JavaScript development
- **Ant Design**: Professional UI component library
- **React Router**: Client-side routing and navigation
- **Axios**: HTTP client for API communication
- **ECharts**: Data visualization library
- **React Leaflet**: Interactive maps integration
- **i18next**: Internationalization framework

### Backend Technologies
- **Flask**: Lightweight web framework
- **SQLAlchemy**: Database ORM and management
- **NumPy**: Numerical computing and array operations
- **Pandas**: Data manipulation and analysis
- **Scikit-learn**: Machine learning utilities
- **Requests**: HTTP library for web scraping
- **Beautiful Soup**: HTML parsing for data extraction

### Database & Storage
- **SQLite**: Lightweight database for development
- **PostgreSQL**: Production-ready database (optional)
- **Redis**: Caching and session management (optional)

## 📊 Data Sources

The system integrates data from multiple rental platforms:

- **Beike (贝壳找房)**: Comprehensive property listings
- **Lianjia (链家)**: Professional real estate platform
- **Mock Data**: Simulated data for testing and development
- **User Input**: Manual property additions and preferences

## 🎨 User Interface Features

### Dashboard
- Real-time statistics and system overview
- Quick access to key features
- Algorithm performance metrics

### Property Search & Filtering
- Multi-criteria search functionality
- Advanced filtering options
- Real-time result updates

### Recommendation Results
- Algorithm comparison views
- Detailed property information
- Interactive score breakdowns

### Data Visualization
- Multiple chart types for different analyses
- Interactive data exploration
- Export capabilities for reports

## 🔧 Configuration

### Environment Variables
```bash
# Backend Configuration
FLASK_ENV=development
DATABASE_URL=sqlite:///app.db
SECRET_KEY=your-secret-key

# Frontend Configuration
REACT_APP_API_BASE_URL=http://localhost:5000
REACT_APP_DEFAULT_LANGUAGE=en-US
```

### Algorithm Parameters
```python
# TOPSIS Configuration
TOPSIS_WEIGHTS = {
    'price': 0.25,
    'area': 0.25,
    'location': 0.20,
    'transportation': 0.20,
    'facilities': 0.10
}

# AHP Configuration
AHP_CRITERIA = ['price', 'area', 'location', 'transportation', 'facilities']
AHP_CONSISTENCY_RATIO_THRESHOLD = 0.1
```

## 📈 Performance Optimization

### Frontend Optimizations
- **Code Splitting**: Lazy loading of components
- **Memoization**: React.memo and useMemo for performance
- **Virtual Scrolling**: Efficient rendering of large lists
- **Image Optimization**: Compressed and optimized assets

### Backend Optimizations
- **Database Indexing**: Optimized query performance
- **Caching**: Redis-based response caching
- **Async Processing**: Background task processing
- **Connection Pooling**: Efficient database connections

## 🧪 Testing

### Frontend Testing
```bash
cd frontend
npm test                    # Run unit tests
npm run test:coverage      # Generate coverage report
npm run test:e2e          # Run end-to-end tests
```

### Backend Testing
```bash
cd backend
python -m pytest tests/    # Run unit tests
python -m pytest --cov     # Generate coverage report
```

## 📚 API Documentation

### Core Endpoints

#### Property Management
- `GET /api/houses` - Retrieve property listings
- `POST /api/houses` - Create new property
- `PUT /api/houses/{id}` - Update property
- `DELETE /api/houses/{id}` - Delete property

#### Recommendations
- `POST /api/recommendations` - Generate recommendations
- `GET /api/algorithms` - List available algorithms
- `POST /api/algorithm-comparison` - Compare algorithms

#### Data Analysis
- `GET /api/statistics` - Get system statistics
- `GET /api/analysis` - Generate data analysis

#### Crawler Management
- `GET /api/crawler/status` - Get crawler status
- `POST /api/crawler/start` - Start crawler
- `GET /api/crawler/results` - Get crawler results

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Follow the existing code style and conventions
- Add appropriate tests for new features
- Update documentation for API changes
- Ensure all tests pass before submitting

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Academic Research**: Based on Multi-Criteria Decision Making theories
- **Open Source Community**: Built with amazing open-source libraries
- **Data Sources**: Beike and Lianjia for property data
- **Contributors**: All developers who contributed to this project

## 📞 Contact

- **Project Maintainer**: [Your Name]
- **Email**: your.email@example.com
- **GitHub**: [shb3174981178](https://github.com/shb3174981178)
- **Project Link**: https://github.com/shb3174981178/cs-project.git

## 🔮 Future Enhancements

- **Machine Learning Integration**: Advanced ML models for better predictions
- **Mobile Application**: Native mobile apps for iOS and Android
- **Blockchain Integration**: Decentralized property verification
- **AI Chatbot**: Intelligent property search assistant
- **Social Features**: User reviews and community recommendations
- **Advanced Analytics**: Predictive market analysis and trends

---

**Note**: This is a research project demonstrating the application of MCDM algorithms in real estate recommendation systems. The system is designed for educational and research purposes.
