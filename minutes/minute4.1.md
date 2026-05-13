Minute 4.1
Day: 03/05/2026
Starting Time: 14h32m 
Ending Time: 15h56m
Minutes taken by: Eduardo Laranjeiro (Team Manager) 

Participants: Bernardo Coelho, Eduardo Laranjeiro, João Pereira and João Tomásio

# Agenda:
- Final architecture 
- Login
- Live tracking

## Discussion topics
- User login and authentication .
- What metrics should be used to define the safe heart rate interval.
- What metrics should be used to classify the energy based on the sleep statistics.
- How should the live tracking work.
- Frontend-Backend connection.
- Frontend improvements

# Decisions
- Live tracking should update the heart rate every 5 seconds.
- The heart rate interval will be calculated based on the age.
- The energy level will be calculated based on the stats of the last night (the amount of hours of each sleep "state")
- Use JWT and KeyCloack
- Frontend improvements

# Tasks
- Connect frontend and backend 
- Implement login
- Implement live tracker
- Improve frontend (Dashboard and Login)

