# Blog Analytics API

Env (.env):

PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/duseca_task
JWT_SECRET=change_me

Scripts:

- dev: nodemon src/server.js
- start: node src/server.js

Routes:

- POST /api/auth/register { username, password }
- POST /api/auth/login { username, password } -> { token }
- POST /api/posts (JWT) { title, content, author }
- POST /api/posts/:postId/comments { text, commenter }
- GET  /api/posts?search=&author=&page=&limit= -> items with commentCount
- GET  /api/analytics/top-authors
- GET  /api/analytics/most-commented
- GET  /api/analytics/posts-per-day


