# CivicPulse - MySQL setup

This project is configured to use MySQL instead of H2.

## 1. Install and start MySQL Server
Install MySQL Community Server and ensure the MySQL service is running.

## 2. Create the database
In MySQL Workbench or the MySQL command line, run:

```sql
CREATE DATABASE civicpulse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 3. Set your MySQL password
Open `backend/src/main/resources/application.properties`.
The default configuration reads environment variables `MYSQL_USER` (default `root`) and `MYSQL_PASSWORD` (default `change_me`).

Set `MYSQL_PASSWORD` to your actual MySQL root password before starting the backend. In Windows PowerShell, for the current terminal only:

```powershell
$env:MYSQL_USER="root"
$env:MYSQL_PASSWORD="YOUR_ACTUAL_MYSQL_PASSWORD"
```

Replace the example value with the password you created for MySQL. Alternatively, edit the `spring.datasource.password` line in `application.properties` directly.

## 4. Start the backend
From a terminal:

```powershell
cd backend
mvn clean spring-boot:run
```

Or run `start_backend_windows.bat` after setting the environment variables in that same terminal session. If you use the batch file by double-clicking, environment variables set in a separate terminal will not carry over.

The first successful startup should create/update tables based on the JPA entities. `spring.jpa.hibernate.ddl-auto=update` does not migrate existing H2 records to MySQL.

## 5. View data
In MySQL Workbench, refresh Schemas and expand `civicpulse` > Tables. You can also run:

```sql
USE civicpulse;
SHOW TABLES;
```

Use `SELECT * FROM table_name;` with a real table name from `SHOW TABLES` to inspect records.

## Notes
- H2 console is no longer enabled because the app is configured for MySQL.
- Existing records in the H2 database are not automatically copied into MySQL. Back up and migrate them separately if needed.
- Keep your database password private; do not commit real credentials to a public repository.
