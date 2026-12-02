# SVM integration

CivicPulse uses the trained TF-IDF + LinearSVC model through the Python FastAPI service in `svm_service/`. Spring Boot calls the service at `http://127.0.0.1:8000` for agency predictions.

Start the Python service using the commands in `README.md`, then start the Spring Boot backend from the `backend/` directory. Prediction is returned as a recommendation and is not saved as a separate agency field in the issue record.


## Department authority workflow
The admin dashboard has four department cards. Department Authority accounts can be registered for Electricity, Water Supply, Garbage (`Sanitation & Waste`), or Road (`Roads & Potholes`). Each authority sees its department queue and may assign a complaint only to an officer in the same department.
