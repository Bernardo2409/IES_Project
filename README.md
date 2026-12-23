# EvoBlast (ies2526-G503)

## Project abstract
This product is designed to facilitate the measurement of common daily health metrics in an accessible and efficient way, helping the average user maintain a clear understanding of their health statistics. The system monitors the user’s physical state throughout the day, ranging from rest and sleep to active periods of running or walking. 

By analysing data from wearables, the system classifies health into quality tiers and provides a history system for long-term wellness tracking. It features an automated emergency protocol to notify designated contacts if anomalous values are detected and generates weekly/monthly recaps to summarise activity trends.


## Project team

| Nmec | Name | Email | Github | Roles |
| :--- | :--- | :--- | :--- | :--- |
| 126156 | Eduardo Laranjeiro | eduardo.m.laranjeiro@ua.pt | [EduWo18](https://github.com/EduWo18) | Team Manager |
| 125683 | João Pereira | jp.pereira@ua.pt | [uflist](https://github.com/uflist) | Product Owner |
| 120132 | João Tomásio | joaotomasio05@ua.pt | [jpstomasio](https://github.com/jpstomasio) | Architect |
| 125059 | Bernardo Coelho | bernardomcoelho@ua.pt | [Bernardo2409 ](https://github.com/Bernardo2409) | DevOps Master |


## Architecture Diagram 
![Architecture Diagram](reports/architecture-diagram.png)

## [Project] Bookmarks
* **Management Board (Backlog):** [GitHub Projects Board](https://github.com/orgs/detiuaveiro/projects/206)
* **Project Report (Cloud):** [Google Docs Report](https://docs.google.com/document/d/1uMxXV7Tdxcwq_b4ELE5UtShMr1-6lRgo/edit?usp=sharing)
* **Demo:**[Small Demo Video](https://drive.google.com/file/d/1EmQ5HdZqoUZmcUoVVa5iNOpVfpwA9A1Z/view?usp=sharing)
* **API Documentation (Swagger):** [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)
* **Frontend (Interface):** [http://localhost:5173](http://localhost:5173)
* **RabbitMQ Management UI:** [http://localhost:15672](http://localhost:15672)

## Setup and Running (Docker)

The project is fully containerized, meaning **you do not need to install Java, Node.js, or PostgreSQL** on your local machine. Everything is handled by Docker.

### 1. Clone the repository
```bash
git clone https://github.com/detiuaveiro/ies2526-group-project-G503.git
cd ies2526-group-project-G503
```

### 2. Configuration (Optional)
The system is pre-configured with default values. If you wish to customize database credentials or ports, create a `.env` file in the `ProjI/` directory:

- **macOS / Linux / Git Bash:**
  ```bash
  cd ProjI
  cp .env.example .env
  ```
- **Windows (PowerShell):**
  ```powershell
  cd ProjI
  copy .env.example .env
  ```

The simulated sensors also need `INTERNAL_API_TOKEN` in the `.env` file. Use a long random value, for example from `openssl rand -hex 32`. Without it, the backend refuses their requests and no sensor data is generated.

### 3. Launch the Project
From the `ProjI/` directory, run:
```bash
docker compose up --build
```

---

## Accessing the Application
Once the containers are running, you can access the services at:

- **Frontend (Interface):** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:8080](http://localhost:8080)
- **Swagger Documentation:** [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)
- **RabbitMQ Management UI:** [http://localhost:15672](http://localhost:15672)
