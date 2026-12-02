# GitHub publishing notes

This archive is prepared for source-code version control.

## Before publishing
- Check that no real passwords, API keys, access tokens, or private data are present.
- Keep database credentials in environment variables, not in committed files.
- Do not commit local virtual environments, `node_modules`, Maven `target` folders, logs, or local database files.
- The included trained SVM model and CSV datasets are retained because the project may use them for prediction/training. Check dataset licensing and privacy before making the repository public.

## Suggested repository description
CivicPulse is a civic issue reporting and management web application with a React frontend, Java Spring Boot backend, MySQL database, and Python-based SVM complaint department prediction service.
