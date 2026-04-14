# ies2526-group-project-G503


## Project abstract
**[EvoBlast]**
This product is designed to facilitate the measurement of common daily health metrics in an accessible and efficient way, helping the average user maintain a clear understanding of their health statistics. The system monitors the user’s physical state throughout the day, ranging from rest and sleep to active periods of running or walking. 

By analysing data from wearables, the system classifies health into quality tiers and provides a history system for long-term wellness tracking. It features an automated emergency protocol to notify designated contacts if anomalous values are detected and generates weekly/monthly recaps to summarise activity trends.

## Project team

| Nmec | Name | Email | Github | Roles |
| :--- | :--- | :--- | :--- | :--- |
| 126156 | Eduardo Laranjeiro | eduardo.m.laranjeiro@ua.pt | [EduWo18](https://github.com/EduWo18) | Team Manager |
| 125683 | João Pereira | jp.pereira@ua.pt | [uflist](https://github.com/uflist) | Product Owner |
| 120132 | João Tomásio | joaotomasio05@ua.pt | [jpstomasio](https://github.com/jpstomasio) | Architect |
| 125059 | Bernardo Coelho | bernardomcoelho@ua.pt | [Bernardo2409 ](https://github.com/Bernardo2409) | DevOps Master |


## Architeture Diagram
*Updated diagram for each iteration.*

## [Project] Bookmarks
* **Management Board (Backlog):** [GitHub Projects Board](https://github.com/orgs/detiuaveiro/projects/206)
* **Project Report (Cloud):** [Google Docs Report](https://docs.google.com/document/d/1uMxXV7Tdxcwq_b4ELE5UtShMr1-6lRgo/edit?usp=sharing)

## Database setup

The backend uses PostgreSQL through Docker Compose.

- Start the database and backend with `docker compose up db backend` from `ProjI/`.
- Apply the schema migrations with `npm run migrate` inside `ProjI/backend`.
- Connection settings are read from `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD`.


